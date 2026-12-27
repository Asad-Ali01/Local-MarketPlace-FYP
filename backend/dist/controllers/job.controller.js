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
exports.cancelJobController = exports.updateJobController = exports.getJobByIdController = exports.getOpenJobsController = exports.getMyJobsController = exports.createJobController = void 0;
const job_service_1 = require("../services/job.service");
const asynHandler_1 = require("../utils/asynHandler");
const job_schema_1 = require("../schema/job.schema");
const ApiError_1 = require("../utils/ApiError");
const ApiRespose_1 = require("../utils/ApiRespose");
// Create a new job
exports.createJobController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const jobData = job_schema_1.createJobSchema.parse(req.body);
    const clientId = req.user._id.toString();
    const job = yield (0, job_service_1.createJob)(clientId, jobData);
    return res
        .status(201)
        .json(new ApiRespose_1.ApiResponse(201, job, 'Job created successfully'));
}));
// Get jobs created by the logged-in client
exports.getMyJobsController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const clientId = req.user._id.toString();
    const limit = Number(req.query.limit) || 10;
    const cursor = typeof req.query.cursor === 'string'
        ? req.query.cursor
        : undefined;
    const jobs = yield (0, job_service_1.getMyJobs)(clientId, { limit, cursor });
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, jobs, 'Your jobs fetched successfully'));
}));
// Get all open jobs
exports.getOpenJobsController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const limit = Number(req.query.limit) || 10;
    const providerId = req.user._id.toString();
    const cursor = typeof req.query.cursor === 'string'
        ? req.query.cursor
        : undefined;
    const jobs = yield (0, job_service_1.getOpenJobs)(providerId, { limit, cursor });
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, jobs, 'Open jobs fetched successfully'));
}));
// Get one job by its ID
exports.getJobByIdController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { jobId } = req.params;
    if (!jobId) {
        throw new ApiError_1.ApiError(400, 'Job ID is required');
    }
    const job = yield (0, job_service_1.getJobById)(jobId);
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, job, 'Job fetched successfully'));
}));
// Update a job owned by the logged-in client
exports.updateJobController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { jobId } = req.params;
    const clientId = req.user._id.toString();
    if (!jobId) {
        throw new ApiError_1.ApiError(400, 'Job ID is required');
    }
    // console.log("req.body: ",req.body)
    const updates = job_schema_1.updateJobSchema.parse(req.body);
    const job = yield (0, job_service_1.updateJob)(clientId, jobId, updates);
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, job, 'Job updated successfully'));
}));
// Cancel a job owned by the logged-in client
exports.cancelJobController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { jobId } = req.params;
    const clientId = req.user._id.toString();
    if (!jobId) {
        throw new ApiError_1.ApiError(400, 'Job ID is required');
    }
    const job = yield (0, job_service_1.cancelJob)(clientId, jobId);
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, job, 'Job cancelled successfully'));
}));
