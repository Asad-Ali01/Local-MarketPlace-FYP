import mongoose, { Types } from "mongoose";
import Proposal, {
  IEstimatedDuration,
  ProposalBudgetType,
} from "../models/proposal.model";
import { Job } from "../models/job.model";
import { ApiError } from "../utils/ApiError";
import { User } from "../models/user.model";
import { Gig } from "../models/gig.model";
import { Order } from "../models/order.model";
import { generateOrderNumber } from "../utils/generateOrderNumber";
import Review from "../models/review.model";

interface CreateProposalInput {
  jobId: string;
  providerId: string;
  coverLetter: string;
  budgetType: ProposalBudgetType;
  proposedBudget: number;
  estimatedDuration: IEstimatedDuration;
  gigId?: string;
}
type ProposalDecision = "ACCEPTED" | "REJECTED";
export const createProposalService = async ({
  jobId,
  providerId,
  coverLetter,
  budgetType,
  proposedBudget,
  estimatedDuration,
  gigId,
}: CreateProposalInput) => {
  const session = await mongoose.startSession();

  try {
    const createdProposal = await session.withTransaction(async () => {
      // Find the job
      const job = await Job.findById(jobId).session(session);

      if (!job) {
        throw new ApiError(404, "Job not found");
      }

      // Check whether the job is open
      if (job.status !== "OPEN") {
        throw new ApiError(400, "This job is no longer accepting proposals");
      }

      // Prevent the client from applying to their own job
      if (job.client.toString() === providerId) {
        throw new ApiError(403, "You cannot apply to your own job");
      }

      // Check for an existing proposal
      const existingProposal = await Proposal.findOne({
        job: jobId,
        provider: providerId,
      }).session(session);

      if (existingProposal) {
        throw new ApiError(409, "You have already submitted a proposal");
      }

      // Create proposal
      const [proposal] = await Proposal.create(
        [
          {
            job: jobId,
            provider: providerId,
            coverLetter,
            budgetType,
            proposedBudget,
            estimatedDuration,
            ...(gigId ? { gig: gigId } : {}),
          },
        ],
        { session },
      );
      console.log("GIG: ", gigId, " proposal: ", proposal);
      // Increment application count
      const updatedJob = await Job.findOneAndUpdate(
        {
          _id: jobId,
          status: "OPEN",
        },
        {
          $inc: { applicationsCount: 1 },
        },
        {
          returnDocument: "after",
          session,
        },
      );

      if (!updatedJob) {
        throw new ApiError(400, "Job is no longer accepting proposals");
      }

      return proposal;
    });

    return createdProposal;
  } catch (error: any) {
    // Handle duplicate requests, including concurrent requests
    if (error.code === 11000) {
      throw new ApiError(409, "You have already submitted a proposal");
    }

    throw error;
  } finally {
    await session.endSession();
  }
};
export const getMyProposalsProviderService = async (
  providerId: Types.ObjectId,
) => {
  const proposals = await Proposal.find({
    provider: providerId,
  })
    .populate({
      path: "job",
      select: "title status budgetType budgetMin budgetMax",
    })
    .sort({ createdAt: -1 })
    .lean();

  return proposals;
};
export const getMyProposalsClientService = async (clientId: Types.ObjectId) => {
  // 1. Fetch only jobs belonging to this client
  const jobs = await Job.find({
    client: clientId,
  }).select("_id");

  // 2. Extract job IDs
  const jobIds = jobs.map((job) => job._id);
  if (!jobIds.length) return [];
  // 3. Fetch proposals associated with those jobs
  const proposals = await Proposal.find({
    job: { $in: jobIds },
  })
    .populate({
      path: "job",
      select: "title status budgetType budgetMin budgetMax",
    })
    .populate({
      path: "provider",
      select: "name email avatar",
    })
    .sort({ createdAt: -1 })
    .lean();

  return proposals;
};
export const withdrawProposalService = async (
  proposalId: string,
  providerId: Types.ObjectId,
) => {
  if (!proposalId) {
    throw new ApiError(400, "Proposal ID is required");
  }

  const proposal = await Proposal.findOneAndUpdate(
    {
      _id: proposalId,
      provider: providerId,
      status: "PENDING",
    },
    {
      $set: {
        status: "WITHDRAWN",
      },
    },
    {
      returnDocument: "after",
    },
  );

  if (!proposal) {
    throw new ApiError(404, "Proposal not found or it cannot be withdrawn");
  }

  return {};
};

export const getSingleProposalService = async (
  proposalId: string,
  userId: Types.ObjectId,
) => {
  if (!mongoose.isValidObjectId(proposalId)) {
    throw new ApiError(400, "Invalid proposal ID");
  }
  const [proposal] = await Proposal.aggregate([
    {
      $match: {
        _id: new Types.ObjectId(proposalId),
      },
    },
    {
      $lookup: {
        from: "jobs",
        localField: "job",
        foreignField: "_id",
        as: "job",
      },
    },
    {
      $unwind: "$job",
    },
    {
      $match: {
        $or: [
          { provider: new Types.ObjectId(userId) },
          { "job.client": new Types.ObjectId(userId) },
        ],
      },
    },
  ]);

  if (!proposal) {
    throw new ApiError(404, "Proposal not found");
  }

  return proposal;
};

export const getProposalsByJobService = async (
  jobId: string,
  clientId: Types.ObjectId,
) => {
  // 1. Verify that the job exists and belongs to this client
  const job = await Job.findOne({
    _id: jobId,
    client: clientId,
  });

  if (!job) {
    throw new ApiError(
      404,
      "Job not found or you are not authorized to view its proposals",
    );
  }

  // 2. Fetch all proposals submitted for this job
  const proposals = await Proposal.find({ job: jobId })
    .populate("provider", "name avatar")
    .populate({
      path: "gig",
      select:
        "title description images location status rating totalReviews totalOrders startingPrice tags category subCategory createdAt",
      populate: [
        {
          path: "category",
          select: "name slug",
        },
        {
          path: "subCategory",
          select: "name slug",
        },
      ],
    })
    .sort({ createdAt: -1 });

  return proposals;
};

export const updateProposalStatusService = async (
  proposalId: string,
  clientId: string,
  status: ProposalDecision,
) => {
  const session = await mongoose.startSession();

  let updatedProposal = null;
  let createdOrder = null;

  try {
    await session.withTransaction(async () => {
      // 1. Find the proposal
      const proposal = await Proposal.findById(proposalId).session(session);

      if (!proposal) {
        throw new ApiError(404, "Proposal not found");
      }

      // 2. Verify that the authenticated client owns the job
      const job = await Job.findOne({
        _id: proposal.job,
        client: clientId,
      }).session(session);

      if (!job) {
        throw new ApiError(
          403,
          "You are not authorized to manage this proposal",
        );
      }

      // 3. Only pending proposals can be updated
      if (proposal.status !== "PENDING") {
        throw new ApiError(400, "Only pending proposals can be updated");
      }

      // 4. Handle rejection
      if (status === "REJECTED") {
        updatedProposal = await Proposal.findOneAndUpdate(
          {
            _id: proposalId,
            status: "PENDING",
          },
          {
            $set: { status: "REJECTED" },
          },
          {
            new: true,
            runValidators: true,
            session,
          },
        );

        if (!updatedProposal) {
          throw new ApiError(409, "Proposal status has already been changed");
        }

        return;
      }

      // 5. Accepting a proposal: job must still be OPEN
      const updatedJob = await Job.updateOne(
        {
          _id: job._id,
          client: clientId,
          status: "OPEN",
        },
        {
          $set: { status: "IN_PROGRESS" },
        },
        { session },
      );

      if (updatedJob.modifiedCount === 0) {
        throw new ApiError(409, "This job is no longer accepting proposals");
      }

      // 6. Accept the selected proposal
      updatedProposal = await Proposal.findOneAndUpdate(
        {
          _id: proposalId,
          status: "PENDING",
        },
        {
          $set: { status: "ACCEPTED" },
        },
        {
          new: true,
          runValidators: true,
          session,
        },
      );

      if (!updatedProposal) {
        throw new ApiError(409, "Proposal status has already been changed");
      }

      // 7. Reject all other pending proposals for this job
      await Proposal.updateMany(
        {
          job: job._id,
          _id: { $ne: proposalId },
          status: "PENDING",
        },
        {
          $set: { status: "REJECTED" },
        },
        { session },
      );

      // 8. Calculate the order deadline
      const deadline = new Date();

      const { value, unit } = proposal.estimatedDuration;

      switch (unit) {
        case "days":
          deadline.setDate(deadline.getDate() + value);
          break;

        case "weeks":
          deadline.setDate(deadline.getDate() + value * 7);
          break;

        case "months":
          deadline.setMonth(deadline.getMonth() + value);
          break;
      }
      const orderNumber = await generateOrderNumber();
      // 9. Create order from the accepted proposal
      const [order] = await Order.create(
        [
          {
            title: job.title,
            proposal: proposal._id,
            job: proposal.job._id,
            gig: proposal.gig ?? null,
            provider: proposal.provider._id,
            client: clientId,
            price: proposal.proposedBudget,
            deadline,
            status: "in_progress",
            orderNumber,
            estimatedDuration: {
              unit: proposal.estimatedDuration.unit,
              value: proposal.estimatedDuration.value,
            },
            budgetType: proposal.budgetType,
          },
        ],
        { session },
      );

      createdOrder = order;
    });

    return {
      proposal: updatedProposal,
      order: createdOrder,
    };
  } finally {
    await session.endSession();
  }
};
