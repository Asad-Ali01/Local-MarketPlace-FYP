"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProposalStatusController = exports.getProposalsByJobController = exports.getSingleProposalController = exports.withdrawProposalController = exports.getMyProposalsClientController = exports.getMyProposalsProviderController = exports.createProposalController = void 0;
const proposal_service_1 = require("../services/proposal.service");
const asynHandler_1 = require("../utils/asynHandler");
const ApiRespose_1 = require("../utils/ApiRespose");
const ApiError_1 = require("../utils/ApiError");
const mongoose_1 = require("mongoose");
exports.createProposalController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { jobId } = req.params;
    const { coverLetter, budgetType, proposedBudget, estimatedDuration, gigId } = req.body;
    const providerId = req.user._id.toString();
    const proposal = yield (0, proposal_service_1.createProposalService)({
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
        .json(new ApiRespose_1.ApiResponse(201, proposal, "Proposal submitted successfully"));
}));
exports.getMyProposalsProviderController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const providerId = req.user._id;
    const proposals = yield (0, proposal_service_1.getMyProposalsProviderService)(providerId);
    res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, proposals, "Your proposals retrieved successfully"));
}));
exports.getMyProposalsClientController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const clientId = req.user._id;
    const proposals = yield (0, proposal_service_1.getMyProposalsClientService)(new mongoose_1.Types.ObjectId(clientId));
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, proposals, "Proposals fetched successfully"));
}));
exports.withdrawProposalController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { proposalId } = req.params;
    const providerId = req.user._id;
    yield (0, proposal_service_1.withdrawProposalService)(proposalId, providerId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "Proposal withdrawn successfully"));
}));
exports.getSingleProposalController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { proposalId } = req.params;
    const userId = req.user._id;
    const proposal = yield (0, proposal_service_1.getSingleProposalService)(proposalId, userId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, proposal, "Proposal fetched successfully"));
}));
exports.getProposalsByJobController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { jobId } = req.params;
    const clientId = req.user._id;
    const proposals = yield (0, proposal_service_1.getProposalsByJobService)(jobId, clientId);
    res.status(200).json(new ApiRespose_1.ApiResponse(200, proposals, "Job proposals fetched successfully"));
}));
exports.updateProposalStatusController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { proposalId } = req.params;
    const { status } = req.body;
    // Validate requested status
    if (!["ACCEPTED", "REJECTED"].includes(status)) {
        throw new ApiError_1.ApiError(400, "Status must be either ACCEPTED or REJECTED");
    }
    const clientId = req.user._id.toString();
    const updatedProposal = yield (0, proposal_service_1.updateProposalStatusService)(proposalId, clientId, status);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, updatedProposal, `Proposal ${status.toLowerCase()} successfully`));
}));
