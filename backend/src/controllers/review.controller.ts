
import { Request, Response } from "express";

import {
  createReviewService,
  updateReviewService,
  getOrderReviewService,
  deleteReviewService,
  getProviderReviewsService,
  getGigReviewsService,
} from "../services/review.services";
import { asyncHandler } from "../utils/asynHandler";
import { ApiResponse } from "../utils/ApiRespose";

// ========================================
// CREATE REVIEW
// ========================================

export const createReviewController = asyncHandler(
  async (req: Request<{orderId:string;}>, res: Response) => {
    const { orderId } = req.params;
    const clientId = req.user?._id;

    const review = await createReviewService(
      orderId,
      clientId.toString(),
      req.body
    );

    res.status(201).json(
      new ApiResponse(
        201,
        review,
        "Review submitted successfully"
      )
    );
  }
);

// ========================================
// UPDATE REVIEW
// ========================================

export const updateReviewController = asyncHandler(
  async (req: Request<{reviewId:string;}>, res: Response) => {
    const { reviewId } = req.params;
    const clientId = req.user?._id;

    const updatedReview = await updateReviewService(
      reviewId,
      clientId.toString(),
      req.body
    );

    res.status(200).json(
      new ApiResponse(
        200,
        updatedReview,
        "Review updated successfully"
      )
    );
  }
);

// ========================================
// GET REVIEW BY ORDER
// ========================================

export const getOrderReviewController = asyncHandler(
  async (req: Request<{orderId:string}>, res: Response) => {
    const { orderId } = req.params;
    const userId = req.user?._id;

    const review = await getOrderReviewService(
      orderId,
      userId.toString()
    );

    res.status(200).json(
      new ApiResponse(
        200,
        review,
        "Order review fetched successfully"
      )
    );
  }
);

// ========================================
// DELETE REVIEW (ADMIN ONLY)
// ========================================

export const deleteReviewController = asyncHandler(
  async (req: Request<{reviewId:string;}>, res: Response) => {
    const { reviewId } = req.params;

    const deletedReview = await deleteReviewService(reviewId);

    res.status(200).json(
      new ApiResponse(
        200,
        deletedReview,
        "Review deleted successfully"
      )
    );
  }
);

// ========================================
// GET PROVIDER REVIEWS
// ========================================

export const getProviderReviewsController = asyncHandler(
  async (req: Request<{providerId:string;}>, res: Response) => {
    const { providerId } = req.params;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await getProviderReviewsService(
      providerId,
      { page, limit }
    );

    res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Provider reviews fetched successfully"
      )
    );
  }
);

export const getGigReviewsController = asyncHandler(
  async (req: Request<{gigId:string;}>, res: Response) => {
    const { gigId } = req.params;

    const { page, limit } = req.query;

    const result = await getGigReviewsService(gigId, {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
    });

    return res
      .status(200)
      .json(new ApiResponse(200, result, "Gig reviews fetched successfully"));
  },
);