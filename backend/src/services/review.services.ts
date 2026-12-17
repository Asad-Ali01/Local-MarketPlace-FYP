import mongoose, { Types } from "mongoose";
import Review from "../models/review.model";
import { ApiError } from "../utils/ApiError";
import { Order } from "../models/order.model";
import { validateComment, validateRating } from "../utils/reviewsUtil";
import { User } from "../models/user.model";
import { Gig } from "../models/gig.model";

interface ICreateReviewData {
  rating: number;
  comment?: string;
}

export const createReviewService = async (
  orderId: string,
  clientId: string,
  data: ICreateReviewData,
) => {
  const { rating } = data;
  const comment = data.comment?.trim();

  // 1. Validate rating
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    throw new ApiError(400, "Rating must be an integer between 1 and 5");
  }

  // 2. Validate comment
  if (comment && comment.length > 1000) {
    throw new ApiError(400, "Review comment cannot exceed 1000 characters");
  }

  const session = await mongoose.startSession();

  try {
    let createdReview = null;

    await session.withTransaction(async () => {
      // 3. Find order belonging to this client
      const order = await Order.findOne({
        _id: orderId,
        client: clientId,
      }).session(session);

      if (!order) {
        throw new ApiError(404, "Order not found or you are not authorized");
      }

      // 4. Check order completion
      if (order.status !== "completed") {
        throw new ApiError(400, "You can only review completed orders");
      }

      // 5. Prevent duplicate review
      const existingReview = await Review.findOne({
        order: order._id,
      }).session(session);

      if (existingReview) {
        throw new ApiError(409, "You have already reviewed this order");
      }

      // 6. Create review
      const [review] = await Review.create(
        [
          {
            order: order._id,
            client: order.client,
            provider: order.provider,
            rating,
            comment,
            ...(order.gig && { gig: order.gig }),
          },
        ],
        { session },
      );

      createdReview = review;
    });

    return createdReview;
  } catch (error: any) {
    // Handle duplicate-key error from the unique order index
    if (error.code === 11000) {
      throw new ApiError(409, "You have already reviewed this order");
    }

    throw error;
  } finally {
    await session.endSession();
  }
};

interface ICreateReviewData {
  rating: number;
  comment?: string;
}

interface IUpdateReviewData {
  rating?: number;
  comment?: string;
}

export const updateReviewService = async (
  reviewId: string,
  clientId: string,
  data: IUpdateReviewData,
) => {
  const { rating, comment } = data;

  // 1. Check whether at least one field was provided
  if (rating === undefined && comment === undefined) {
    throw new ApiError(400, "Provide at least one field to update");
  }

  // 2. Validate rating
  if (rating !== undefined) {
    if (typeof rating !== "number" || !Number.isFinite(rating)) {
      throw new ApiError(400, "Rating must be a valid number");
    }

    validateRating(rating);
  }

  // 3. Validate comment
  if (comment !== undefined) {
    if (typeof comment !== "string") {
      throw new ApiError(400, "Comment must be a string");
    }

    validateComment(comment.trim());
  }

  // 4. Find review belonging to this client
  const review = await Review.findOne({
    _id: reviewId,
    client: clientId,
  });

  if (!review) {
    throw new ApiError(404, "Review not found or you are not authorized");
  }

  // 5. Verify that the order is completed
  const order = await Order.findById(review.order);

  if (!order || order.status !== "completed") {
    throw new ApiError(400, "You can only edit reviews for completed orders");
  }

  // 6. Prepare update object
  const updateData: Partial<IUpdateReviewData> = {};

  if (rating !== undefined) {
    updateData.rating = rating;
  }

  if (comment !== undefined) {
    updateData.comment = comment.trim();
  }

  // 7. Update review
  const updatedReview = await Review.findOneAndUpdate(
    {
      _id: reviewId,
      client: clientId,
    },
    updateData,
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedReview) {
    throw new ApiError(404, "Review not found");
  }

  return updatedReview;
};

export const getOrderReviewService = async (
  orderId: string,
  userId: string,
) => {
  const order = await Order.findOne({
    _id: orderId,
    $or: [{ client: userId }, { provider: userId }],
  });

  if (!order) {
    throw new ApiError(404, "Order not found or you are not authorized");
  }

  const review = await Review.findOne({
    order: order._id,
  })
    .populate("client", "name avatar")
    .populate("provider", "name avatar");

  return review;
};

// ========================================
// DELETE REVIEW (ADMIN ONLY)
// ========================================

export const deleteReviewService = async (reviewId: string) => {
  const deletedReview = await Review.findByIdAndDelete(reviewId);

  if (!deletedReview) {
    throw new ApiError(404, "Review not found");
  }

  return deletedReview;
};

interface IGetProviderReviewsOptions {
  page?: number;
  limit?: number;
}
type ReviewFilter = {
  provider?: Types.ObjectId;
  gig?: Types.ObjectId;
};

export const getReviewsByFilterService = async (
  filter: ReviewFilter,
  options: IGetProviderReviewsOptions = {},
) => {
  // 1. Handle pagination
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 10));
  const skip = (page - 1) * limit;

  // 2. Fetch reviews and calculate rating statistics simultaneously
  const [reviews, ratingStats] = await Promise.all([
    Review.find(filter)
      .populate("client", "name avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Review.aggregate([
      {
        $match: filter,
      },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 },
              },
            },
          ],

          distribution: [
            {
              $group: {
                _id: "$rating",
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]),
  ]);

  // 3. Extract summary
  const summary = ratingStats[0]?.summary[0];

  const averageRating = summary?.averageRating ?? 0;
  const totalReviews = summary?.totalReviews ?? 0;

  // 4. Generate rating distribution
  const distribution = ratingStats[0]?.distribution ?? [];

  const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
    const ratingData = distribution.find(
      (item: { _id: number; count: number }) => item._id === star,
    );

    const count = ratingData?.count ?? 0;

    return {
      star,
      count,
      percentage:
        totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0,
    };
  });

  // 5. Return common response
  const totalPages = Math.ceil(totalReviews / limit);

  return {
    reviews,

    stats: {
      averageRating: Number(averageRating.toFixed(1)),
      totalReviews,
      ratingDistribution,
    },

    pagination: {
      currentPage: page,
      limit,
      totalReviews,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

export const getProviderReviewsService = async (
  providerId: string,
  options: IGetProviderReviewsOptions = {},
) => {
  // 1. Check whether provider exists
  const provider = await User.findById(providerId).select("_id");

  if (!provider) {
    throw new ApiError(404, "Provider not found");
  }

  // 2. Reuse common service
  return getReviewsByFilterService({ provider: provider._id }, options);
};

export const getGigReviewsService = async (
  gigId: string,
  options: IGetProviderReviewsOptions = {},
) => {
  // 1. Check whether gig exists
  const gig = await Gig.findById(gigId).select("_id");

  if (!gig) {
    throw new ApiError(404, "Gig not found");
  }

  // 2. Reuse common service
  return getReviewsByFilterService({ gig: gig._id }, options);
};
