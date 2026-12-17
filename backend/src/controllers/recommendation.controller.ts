
import { Request, Response } from "express";
import { asyncHandler } from "../utils/asynHandler";
import { getGigRecommendationsService, getJobRecommendationsService } from "../services/recommendation.services";
import { ApiResponse } from "../utils/ApiRespose";
// Client: Get recommended Gigs for a Job
export const getJobRecommendationsController = asyncHandler(
  async (req: Request<{jobId:string;}>, res: Response) => {
    const { jobId } = req.params;
    const clientId = req.user?._id;

    const recommendations = await getJobRecommendationsService(
      jobId,
      clientId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        recommendations,
        "Job recommendations fetched successfully"
      )
    );
  }
);

// Provider: Get recommended Jobs for a Gig
export const getGigRecommendationsController = asyncHandler(
  async (req: Request<{gigId:string;}>, res: Response) => {
    const { gigId } = req.params;
    const providerId = req.user?._id;

    const recommendations = await getGigRecommendationsService(
      gigId,
      providerId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        recommendations,
        "Gig recommendations fetched successfully"
      )
    );
  }
);
