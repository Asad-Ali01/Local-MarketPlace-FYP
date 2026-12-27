"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProposalStatusService = exports.getProposalsByJobService = exports.getSingleProposalService = exports.withdrawProposalService = exports.getMyProposalsClientService = exports.getMyProposalsProviderService = exports.createProposalService = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const proposal_model_1 = __importDefault(require("../models/proposal.model"));
const job_model_1 = require("../models/job.model");
const ApiError_1 = require("../utils/ApiError");
const order_model_1 = require("../models/order.model");
const generateOrderNumber_1 = require("../utils/generateOrderNumber");
const createProposalService = (_a) => __awaiter(void 0, [_a], void 0, function* ({ jobId, providerId, coverLetter, budgetType, proposedBudget, estimatedDuration, gigId, }) {
    const session = yield mongoose_1.default.startSession();
    try {
        const createdProposal = yield session.withTransaction(() => __awaiter(void 0, void 0, void 0, function* () {
            // Find the job
            const job = yield job_model_1.Job.findById(jobId).session(session);
            if (!job) {
                throw new ApiError_1.ApiError(404, "Job not found");
            }
            // Check whether the job is open
            if (job.status !== "OPEN") {
                throw new ApiError_1.ApiError(400, "This job is no longer accepting proposals");
            }
            // Prevent the client from applying to their own job
            if (job.client.toString() === providerId) {
                throw new ApiError_1.ApiError(403, "You cannot apply to your own job");
            }
            // Check for an existing proposal
            const existingProposal = yield proposal_model_1.default.findOne({
                job: jobId,
                provider: providerId,
            }).session(session);
            if (existingProposal) {
                throw new ApiError_1.ApiError(409, "You have already submitted a proposal");
            }
            // Create proposal
            const [proposal] = yield proposal_model_1.default.create([
                Object.assign({ job: jobId, provider: providerId, coverLetter,
                    budgetType,
                    proposedBudget,
                    estimatedDuration }, (gigId ? { gig: gigId } : {})),
            ], { session });
            console.log("GIG: ", gigId, " proposal: ", proposal);
            // Increment application count
            const updatedJob = yield job_model_1.Job.findOneAndUpdate({
                _id: jobId,
                status: "OPEN",
            }, {
                $inc: { applicationsCount: 1 },
            }, {
                returnDocument: "after",
                session,
            });
            if (!updatedJob) {
                throw new ApiError_1.ApiError(400, "Job is no longer accepting proposals");
            }
            return proposal;
        }));
        return createdProposal;
    }
    catch (error) {
        // Handle duplicate requests, including concurrent requests
        if (error.code === 11000) {
            throw new ApiError_1.ApiError(409, "You have already submitted a proposal");
        }
        throw error;
    }
    finally {
        yield session.endSession();
    }
});
exports.createProposalService = createProposalService;
const getMyProposalsProviderService = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const proposals = yield proposal_model_1.default.find({
        provider: providerId,
    })
        .populate({
        path: "job",
        select: "title status budgetType budgetMin budgetMax",
    })
        .sort({ createdAt: -1 })
        .lean();
    return proposals;
});
exports.getMyProposalsProviderService = getMyProposalsProviderService;
const getMyProposalsClientService = (clientId) => __awaiter(void 0, void 0, void 0, function* () {
    // 1. Fetch only jobs belonging to this client
    const jobs = yield job_model_1.Job.find({
        client: clientId,
    }).select("_id");
    // 2. Extract job IDs
    const jobIds = jobs.map((job) => job._id);
    if (!jobIds.length)
        return [];
    // 3. Fetch proposals associated with those jobs
    const proposals = yield proposal_model_1.default.find({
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
});
exports.getMyProposalsClientService = getMyProposalsClientService;
const withdrawProposalService = (proposalId, providerId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!proposalId) {
        throw new ApiError_1.ApiError(400, "Proposal ID is required");
    }
    const proposal = yield proposal_model_1.default.findOneAndUpdate({
        _id: proposalId,
        provider: providerId,
        status: "PENDING",
    }, {
        $set: {
            status: "WITHDRAWN",
        },
    }, {
        returnDocument: "after",
    });
    if (!proposal) {
        throw new ApiError_1.ApiError(404, "Proposal not found or it cannot be withdrawn");
    }
    return {};
});
exports.withdrawProposalService = withdrawProposalService;
const getSingleProposalService = (proposalId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!mongoose_1.default.isValidObjectId(proposalId)) {
        throw new ApiError_1.ApiError(400, "Invalid proposal ID");
    }
    const [proposal] = yield proposal_model_1.default.aggregate([
        {
            $match: {
                _id: new mongoose_1.Types.ObjectId(proposalId),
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
                    { provider: new mongoose_1.Types.ObjectId(userId) },
                    { "job.client": new mongoose_1.Types.ObjectId(userId) },
                ],
            },
        },
    ]);
    if (!proposal) {
        throw new ApiError_1.ApiError(404, "Proposal not found");
    }
    return proposal;
});
exports.getSingleProposalService = getSingleProposalService;
const getProposalsByJobService = (jobId, clientId) => __awaiter(void 0, void 0, void 0, function* () {
    // 1. Verify that the job exists and belongs to this client
    const job = yield job_model_1.Job.findOne({
        _id: jobId,
        client: clientId,
    });
    if (!job) {
        throw new ApiError_1.ApiError(404, "Job not found or you are not authorized to view its proposals");
    }
    // 2. Fetch all proposals submitted for this job
    const proposals = yield proposal_model_1.default.find({ job: jobId })
        .populate("provider", "name avatar")
        .populate({
        path: "gig",
        select: "title description images location status rating totalReviews totalOrders startingPrice tags category subCategory createdAt",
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
});
exports.getProposalsByJobService = getProposalsByJobService;
const updateProposalStatusService = (proposalId, clientId, status) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    let updatedProposal = null;
    let createdOrder = null;
    try {
        yield session.withTransaction(() => __awaiter(void 0, void 0, void 0, function* () {
            var _a;
            // 1. Find the proposal
            const proposal = yield proposal_model_1.default.findById(proposalId).session(session);
            if (!proposal) {
                throw new ApiError_1.ApiError(404, "Proposal not found");
            }
            // 2. Verify that the authenticated client owns the job
            const job = yield job_model_1.Job.findOne({
                _id: proposal.job,
                client: clientId,
            }).session(session);
            if (!job) {
                throw new ApiError_1.ApiError(403, "You are not authorized to manage this proposal");
            }
            // 3. Only pending proposals can be updated
            if (proposal.status !== "PENDING") {
                throw new ApiError_1.ApiError(400, "Only pending proposals can be updated");
            }
            // 4. Handle rejection
            if (status === "REJECTED") {
                updatedProposal = yield proposal_model_1.default.findOneAndUpdate({
                    _id: proposalId,
                    status: "PENDING",
                }, {
                    $set: { status: "REJECTED" },
                }, {
                    new: true,
                    runValidators: true,
                    session,
                });
                if (!updatedProposal) {
                    throw new ApiError_1.ApiError(409, "Proposal status has already been changed");
                }
                return;
            }
            // 5. Accepting a proposal: job must still be OPEN
            const updatedJob = yield job_model_1.Job.updateOne({
                _id: job._id,
                client: clientId,
                status: "OPEN",
            }, {
                $set: { status: "IN_PROGRESS" },
            }, { session });
            if (updatedJob.modifiedCount === 0) {
                throw new ApiError_1.ApiError(409, "This job is no longer accepting proposals");
            }
            // 6. Accept the selected proposal
            updatedProposal = yield proposal_model_1.default.findOneAndUpdate({
                _id: proposalId,
                status: "PENDING",
            }, {
                $set: { status: "ACCEPTED" },
            }, {
                new: true,
                runValidators: true,
                session,
            });
            if (!updatedProposal) {
                throw new ApiError_1.ApiError(409, "Proposal status has already been changed");
            }
            // 7. Reject all other pending proposals for this job
            yield proposal_model_1.default.updateMany({
                job: job._id,
                _id: { $ne: proposalId },
                status: "PENDING",
            }, {
                $set: { status: "REJECTED" },
            }, { session });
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
            const orderNumber = yield (0, generateOrderNumber_1.generateOrderNumber)();
            // 9. Create order from the accepted proposal
            const [order] = yield order_model_1.Order.create([
                {
                    title: job.title,
                    proposal: proposal._id,
                    job: proposal.job._id,
                    gig: (_a = proposal.gig) !== null && _a !== void 0 ? _a : null,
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
            ], { session });
            createdOrder = order;
        }));
        return {
            proposal: updatedProposal,
            order: createdOrder,
        };
    }
    finally {
        yield session.endSession();
    }
});
exports.updateProposalStatusService = updateProposalStatusService;
