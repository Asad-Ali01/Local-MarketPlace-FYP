import mongoose, { Types } from "mongoose";
import { DeadlineExtension } from "../models/deadlineExtension.model";
import { Order } from "../models/order.model";
import { ISubmissionAttachment, WorkSubmission } from "../models/workSubmission.model";
import { ApiError } from "../utils/ApiError";
import { deleteFromCloudinary, getFileType, uploadToCloudinary } from "../utils/cloudinary";
import Review from "../models/review.model";
import { validateComment, validateRating } from "../utils/reviewsUtil";
interface ICreateDeadlineExtensionData {
  requestedDeadline: Date;
  reason: string;
}

export const getOrderDetailsService = async (
  orderId: string,
  userId: string,
) => {
  // 1. Find order and verify participant access
  const order = await Order.findOne({
    _id: orderId,
    $or: [{ client: userId }, { provider: userId }],
  })
    .populate("client", "name avatar createdAt")
    .populate("provider", "name avatar createdAt")
    .lean();

  if (!order) {
    throw new ApiError(
      404,
      "Order not found or you are not authorized to access it",
    );
  }

  // 2. Fetch submission and deadline extension histories
  const [submissions, deadlineExtensions] = await Promise.all([
    WorkSubmission.find({ order: order._id })
      .populate("provider", "name avatar")
      .sort({ createdAt: 1 })
      .lean(),

    DeadlineExtension.find({ order: order._id })
      .populate("requestedBy", "name avatar")
      .sort({ createdAt: 1 })
      .lean(),
  ]);

  // 3. Determine the other participant
  const isClient = order.client._id.toString() === userId;

  const participant = isClient ? order.provider : order.client;

  const participantRole = isClient ? "provider" : "client";

  // 4. Calculate participant statistics
  const [stats] = await Order.aggregate([
    {
      $match: {
        [participantRole]: participant._id,
        status: "completed",
      },
    },
    {
      $group: {
        _id: null,
        totalOrdersCompleted: { $sum: 1 },
        totalAmount: { $sum: "$price" },
      },
    },
  ]);

  // 5. Prepare role-specific statistics
  const participantStats = {
    totalOrdersCompleted: stats?.totalOrdersCompleted ?? 0,
    ...(participantRole === "provider"
      ? { revenue: stats?.totalAmount ?? 0 }
      : { moneySpent: stats?.totalAmount ?? 0 }),
  };

  // 6. Return complete order details
  return {
    order,
    submissions,
    deadlineExtensions,
    participant,
    participantRole,
    participantStats,
  };
};

export const getAllOrdersService = async (
  userId: string,
  role: "client" | "provider",
) => {
  const filter = role === "client" ? { client: userId } : { provider: userId };

  const orders = await Order.find(filter)
    .select(
      "orderNumber title status price budgetType estimatedDuration deadline deliveryDate createdAt client provider",
    )
    .populate(
      role === "client"
        ? { path: "provider", select: "name avatar" }
        : { path: "client", select: "name avatar" },
    )
    .sort({ createdAt: -1 })
    .lean();

  return orders;
};



export const createDeadlineExtensionService = async (
  orderId: string,
  providerId: string,
  data: ICreateDeadlineExtensionData,
) => {
  // 1. Find the order and verify provider ownership
  const order = await Order.findOne({
    _id: orderId,
    provider: providerId,
  });

  if (!order) {
    throw new ApiError(404, "Order not found or you are not authorized");
  }

  // 2. Check whether the order allows extension requests
  if (!["in_progress", "revision"].includes(order.status)) {
    throw new ApiError(
      400,
      "Deadline extensions are not allowed for this order status",
    );
  }

  // 3. Ensure the order has an existing deadline
  if (!order.deadline) {
    throw new ApiError(
      400,
      "This order does not have an existing deadline",
    );
  }

  // 4. Validate the requested deadline
  const requestedDeadline = new Date(data.requestedDeadline);

  if (requestedDeadline <= order.deadline) {
    throw new ApiError(
      400,
      "Requested deadline must be later than the current deadline",
    );
  }

  // 5. Check for an existing pending extension
  const existingRequest = await DeadlineExtension.findOne({
    order: order._id,
    status: "pending",
  });

  if (existingRequest) {
    throw new ApiError(
      409,
      "A pending deadline extension request already exists",
    );
  }

  // 6. Create the deadline extension request
  try {
    const deadlineExtension = await DeadlineExtension.create({
      order: order._id,
      requestedBy: providerId,
      previousDeadline: order.deadline,
      requestedDeadline,
      reason: data.reason,
    });

    return deadlineExtension;
  } catch (error) {
    // 7. Handle concurrent requests using the unique index
    if ((error as { code?: number }).code === 11000) {
      throw new ApiError(
        409,
        "A pending deadline extension request already exists",
      );
    }

    throw error;
  }
};


export const acceptDeliveryService = async (
  orderId: string,
  clientId: string,
) => {
  const order = await Order.findOne({
    _id: orderId,
    client: clientId,
  });

  if (!order) {
    throw new ApiError(
      404,
      "Order not found or you are not authorized",
    );
  }

  if (order.status !== "delivered") {
    throw new ApiError(
      400,
      "Only delivered orders can be accepted",
    );
  }

  order.status = "completed";

  await order.save();

  return order;
};



interface IRequestRevisionData {
  reason: string;
}

export const requestRevisionService = async (
  orderId: string,
  clientId: string,
  data: IRequestRevisionData,
) => {
  const reason = data.reason?.trim();

  // 1. Validate revision reason
  if (!reason || reason.length < 10) {
    throw new ApiError(
      400,
      "Revision reason must contain at least 10 characters",
    );
  }

  if (reason.length > 1000) {
    throw new ApiError(
      400,
      "Revision reason cannot exceed 1000 characters",
    );
  }

  const session = await mongoose.startSession();

  try {
    let updatedOrder = null;

    await session.withTransaction(async () => {
      // 2. Find order belonging to this client
      const order = await Order.findOne({
        _id: orderId,
        client: clientId,
      }).session(session);

      if (!order) {
        throw new ApiError(
          404,
          "Order not found or you are not authorized",
        );
      }

      // 3. Validate order status
      if (order.status !== "delivered") {
        throw new ApiError(
          400,
          "Revision can only be requested for delivered orders",
        );
      }

      // 4. Find the latest submission
      const latestSubmission = await WorkSubmission.findOne({
        order: order._id,
      })
        .sort({ createdAt: -1 })
        .session(session);

      if (!latestSubmission) {
        throw new ApiError(
          404,
          "No work submission found for this order",
        );
      }

      // 5. Validate submission status
      if (latestSubmission.status !== "submitted") {
        throw new ApiError(
          400,
          "Latest submission cannot be revised",
        );
      }

      // 6. Update latest submission
      latestSubmission.status = "revision_requested";
      latestSubmission.revisionFeedback = reason;
      latestSubmission.reviewedAt = new Date();

      await latestSubmission.save({ session });

      // 7. Update order
      order.status = "revision";
      order.revisionReason = reason;

      await order.save({ session });

      updatedOrder = order;
    });

    return updatedOrder;
  } finally {
    await session.endSession();
  }
};

interface IRespondToDeadlineExtensionData {
  status: "approved" | "rejected";
}

export const respondToDeadlineExtensionService = async (
  orderId: string,
  extensionId: string,
  clientId: string,
  data: IRespondToDeadlineExtensionData,
) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const order = await Order.findOne({
      _id: orderId,
      client: clientId,
    }).session(session);

    if (!order) {
      throw new ApiError(
        404,
        "Order not found or you are not authorized",
      );
    }

    const extension = await DeadlineExtension.findOne({
      _id: extensionId,
      order: order._id,
      status: "pending",
    }).session(session);

    if (!extension) {
      throw new ApiError(
        404,
        "Pending deadline extension request not found",
      );
    }

    if (!["approved", "rejected"].includes(data.status)) {
      throw new ApiError(
        400,
        "Invalid deadline extension response",
      );
    }

    extension.status = data.status;
    extension.respondedAt = new Date();

    if (data.status === "approved") {
      if (
        !order.deadline ||
        order.deadline.getTime() !==
          extension.previousDeadline.getTime()
      ) {
        throw new ApiError(
          409,
          "The order deadline has changed. This request can no longer be approved",
        );
      }

      if (
        !["in_progress", "revision"].includes(order.status)
      ) {
        throw new ApiError(
          400,
          "This order is not eligible for a deadline extension",
        );
      }

      order.deadline = extension.requestedDeadline;

      await order.save({ session });
    }

    await extension.save({ session });

    await session.commitTransaction();

    return extension;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};



interface ICreateWorkSubmission {
  orderId: string;
  providerId: Types.ObjectId | string;
  message: string;
  links?: {
    title: string;
    url: string;
  }[];
  files?: Express.Multer.File[];
}


export const createWorkSubmission = async ({
  orderId,
  providerId,
  message,
  links = [],
  files = [],
}: ICreateWorkSubmission) => {
  if (!message?.trim()) {
    throw new ApiError(400, "Submission message is required");
  }

  const uploadedAssets: {
    public_id: string;
  }[] = [];

  try {
    // 1. Upload attachments to Cloudinary
    const attachments: ISubmissionAttachment[] = [];

    for (const file of files) {
      const result = await uploadToCloudinary(file, providerId, "submissions");
      if (!result) {
        throw new ApiError(500, "File upload failed");
      }
      uploadedAssets.push({
        public_id: result.public_id,
      });

      attachments.push({
        url: result.url,
        public_id: result.public_id,
        type: getFileType(file.mimetype),
        name: file.originalname,
      });
    }

    // 2. Start MongoDB transaction
    const session = await mongoose.startSession();

    try {
      const submission = await session.withTransaction(async () => {
        // 3. Find the order
        const order = await Order.findById(orderId).session(session);

        if (!order) {
          throw new ApiError(404, "Order not found");
        }

        // 4. Verify provider ownership
        if (order.provider.toString() !== providerId.toString()) {
          throw new ApiError(
            403,
            "You are not authorized to submit work for this order",
          );
        }

        // 5. Check order status
        if (!["in_progress", "revision"].includes(order.status)) {
          throw new ApiError(400, "Work cannot be submitted for this order");
        }
   
        // 6. Create work submission
        const [newSubmission] = await WorkSubmission.create(
          [
            {
              order: order._id,
              provider: providerId,
              message: message.trim(),
              attachments,
              links,
              status: "submitted",
            },
          ],
          { session },
        );

        // 7. Update order status
        const updatedOrder = await Order.updateOne(
          {
            _id: order._id,
            status: order.status,
          },
          {
            $set: {
              status: "delivered",
            },
          },
          { session },
        );

        if (updatedOrder.modifiedCount !== 1) {
          throw new ApiError(409, "Order status changed. Please try again.");
        }

        return newSubmission;
      });

      return submission;
    } finally {
      await session.endSession();
    }
  } catch (error) {
    // 8. Clean up Cloudinary files if database operation fails
    await Promise.allSettled(
      uploadedAssets.map((asset) => deleteFromCloudinary(asset.public_id)),
    );

    throw error;
  }
};


