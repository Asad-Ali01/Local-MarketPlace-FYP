
import { Request, Response } from "express";
import { createProposalService, getMyProposalsService, getProposalsByJobService, getProviderProfileService, getSingleProposalService, updateProposalStatusService, withdrawProposalService } from "../services/proposal.service";
import { asyncHandler } from "../utils/asynHandler";
import { ApiResponse } from "../utils/ApiRespose";
import { ApiError } from "../utils/ApiError";
import mongoose from "mongoose";

export const createProposalController = asyncHandler(
  async (req: Request<{ jobId: string }>, res: Response) => {
    const { jobId } = req.params;

    const {
      coverLetter,
      budgetType,
      proposedBudget,
      estimatedDuration,
      gigId
    } = req.body;

    const providerId = req.user._id.toString();

    const proposal = await createProposalService({
      jobId,
      providerId,
      coverLetter,
      budgetType,
      proposedBudget,
      estimatedDuration,
      gigId
    });

    return res
      .status(201)
      .json(
        new ApiResponse(
          201,
          proposal,
          "Proposal submitted successfully"
        )
      );
  }
);




export const getMyProposalsController = asyncHandler(
  async (req: Request, res: Response) => {
    const providerId = req.user._id;

    const proposals = await getMyProposalsService(providerId);

    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          proposals,
          "Your proposals retrieved successfully"
        )
      );
  }
);

export const withdrawProposalController = asyncHandler(
  async (
    req: Request<{ proposalId: string }>,
    res: Response
  ) => {
    const { proposalId } = req.params;

    const providerId = req.user._id;

    await withdrawProposalService(
      proposalId,
      providerId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        {},
        "Proposal withdrawn successfully"
      )
    );
  }
);

export const getSingleProposalController = asyncHandler(
  async (
    req: Request<{ proposalId: string }>,
    res: Response
  ) => {
    const { proposalId } = req.params;

    const providerId = req.user._id;

    const proposal = await getSingleProposalService(
      proposalId,
      providerId
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        proposal,
        "Proposal fetched successfully"
      )
    );
  }
);

export const getProposalsByJobController = asyncHandler(
  async (req: Request<{jobId:string;}>, res: Response) => {
    const { jobId } = req.params;

    const clientId = req.user._id;

    const proposals = await getProposalsByJobService(
      jobId,
      clientId
    );

    res.status(200).json(
      new ApiResponse(
        200,
        proposals,
        "Job proposals fetched successfully"
      )
    );
  }
);


export const updateProposalStatusController = asyncHandler(
  async (req: Request<{proposalId:string;}>, res: Response) => {
    const { proposalId } = req.params;
    const { status } = req.body;

    // Validate requested status
    if (!["ACCEPTED", "REJECTED"].includes(status)) {
      throw new ApiError(
        400,
        "Status must be either ACCEPTED or REJECTED"
      );
    }

    const clientId = req.user._id.toString();

    const updatedProposal = await updateProposalStatusService(
      proposalId,
      clientId,
      status
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        updatedProposal,
        `Proposal ${status.toLowerCase()} successfully`
      )
    );
  }
);

export const getProviderProfileController = asyncHandler(
  async (req: Request<{providerId:string;}>, res: Response) => {
    const { providerId } = req.params;

    // Validate provider ID
    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      throw new ApiError(400, "Invalid provider ID");
    }

    // Call service
    const provider = await getProviderProfileService(providerId);

    // Check whether provider exists
    if (!provider) {
      throw new ApiError(404, "Provider not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          provider,
          "Provider profile fetched successfully"
        )
      );
  }
);