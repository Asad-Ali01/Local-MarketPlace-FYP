
import { Request, Response } from "express";
import mongoose from "mongoose";
import { asyncHandler } from "../utils/asynHandler";
import { ApiError } from "../utils/ApiError";
import { acceptDeliveryService, createDeadlineExtensionService, createWorkSubmission, getAllOrdersService, getOrderDetailsService, requestRevisionService, respondToDeadlineExtensionService } from "../services/order.services";
import { ApiResponse } from "../utils/ApiRespose";



export const getOrderDetailsController = asyncHandler(
  async (req: Request<{orderId:string;}>, res: Response) => {
    const { orderId } = req.params;

    // 1. Validate order ID
    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      throw new ApiError(400, "Invalid order ID");
    }

    // 2. Get authenticated user ID
    const userId = req.user?._id;

    if (!userId) {
      throw new ApiError(401, "Authentication required");
    }

    // 3. Fetch order details
    const orderDetails = await getOrderDetailsService(
      orderId,
      userId.toString()
    );

    // 4. Send response
    return res.status(200).json(
      new ApiResponse(
        200,
        orderDetails,
        "Order details fetched successfully"
      )
    );
  }
);


export const getAllOrdersController = asyncHandler(
  async (req: Request, res: Response) => {
    // 1. Get authenticated user information
    const userId = req.user?._id;
    const role = req.user?.role;

    if (!userId) {
      throw new ApiError(401, "Authentication required");
    }

    // 2. Validate role
    if (role !== "client" && role !== "provider") {
      throw new ApiError(403, "You are not authorized to access orders");
    }

    // 3. Fetch orders
    const orders = await getAllOrdersService(
      userId.toString(),
      role
    );

    // 4. Send response
    return res.status(200).json(
      new ApiResponse(
        200,
        orders,
        "Orders fetched successfully"
      )
    );
  }
);


export const createDeadlineExtensionController = asyncHandler(
  async (req: Request<{orderId:string;}>, res: Response) => {
    const { orderId } = req.params;
    const { requestedDeadline, reason } = req.body;

    // Get provider ID from authenticated user
    const providerId = req.user._id.toString();

    // Validate the date before passing it to the service
    const parsedDeadline = new Date(requestedDeadline);

    if (!requestedDeadline || Number.isNaN(parsedDeadline.getTime())) {
      throw new ApiError(400, "Please provide a valid requested deadline");
    }

    // Call service
    const deadlineExtension = await createDeadlineExtensionService(
      orderId,
      providerId,
      {
        requestedDeadline: parsedDeadline,
        reason,
      },
    );

    return res.status(201).json(
      new ApiResponse(
        201,
        deadlineExtension,
        "Deadline extension request created successfully",
      ),
    );
  },
);


export const acceptDeliveryController = asyncHandler(
  async (req: Request<{orderId:string;}>, res: Response) => {
    const { orderId } = req.params;
    const clientId = req.user._id.toString();

    const order = await acceptDeliveryService(
      orderId,
      clientId,
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        order,
        "Delivery accepted successfully",
      ),
    );
  },
);

export const requestRevisionController = asyncHandler(
  async (req: Request<{orderId:string;}>, res: Response) => {
    const { orderId } = req.params;
    const { reason } = req.body;

    const clientId = req.user._id.toString();

    const order = await requestRevisionService(
      orderId,
      clientId,
      { reason },
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        order,
        "Revision requested successfully",
      ),
    );
  },
);

export const respondToDeadlineExtensionController = asyncHandler(
  async (req: Request<{orderId:string;extensionId:string;}>, res: Response) => {
    const { orderId, extensionId } = req.params;
    const { status } = req.body;

    const clientId = req.user._id.toString();

    if (!["approved", "rejected"].includes(status)) {
      throw new ApiError(
        400,
        "Status must be approved or rejected",
      );
    }

    const extension =
      await respondToDeadlineExtensionService(
        orderId,
        extensionId,
        clientId,
        { status },
      );

    return res.status(200).json(
      new ApiResponse(
        200,
        extension,
        `Deadline extension request ${status} successfully`,
      ),
    );
  },
);



export const createWorkSubmissionController = asyncHandler<{orderId:string;}>(
  async (req, res) => {
    const { orderId } = req.params;
    const { message, links } = req.body;

    const submission = await createWorkSubmission({
      orderId,
      providerId: req.user._id,
      message,
      links: links ? JSON.parse(links) : [],
      files: (req.files as Express.Multer.File[]) || [],
    });

    return res.status(201).json(
      new ApiResponse(
        201,
        submission,
        "Work submitted successfully"
      )
    );
  }
);



