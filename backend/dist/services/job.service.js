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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelJob = exports.updateJob = exports.getJobById = exports.getOpenJobs = exports.getMyJobs = exports.createJob = void 0;
const mongoose_1 = require("mongoose");
const job_model_1 = require("../models/job.model");
const sharedUtil_1 = require("../utils/sharedUtil");
const ApiError_1 = require("../utils/ApiError");
const proposal_model_1 = __importDefault(require("../models/proposal.model"));
const embedding_1 = require("../utils/embedding");
// Create a job for the authenticated client.
const createJob = (clientId, jobData) => __awaiter(void 0, void 0, void 0, function* () {
    (0, sharedUtil_1.validateObjectId)(clientId, "client ID");
    const { title, description, skills, category } = jobData;
    // Prepare text for embedding generation.
    const embeddingText = `
    Title: ${title}
    Description: ${description}
    Skills: ${skills.join(", ")}
    Category: ${category.toString()}
  `;
    // Generate Gemini embedding.
    const embeddings = yield (0, embedding_1.generateEmbedding)(embeddingText);
    if (embeddings.length === 0) {
        throw new ApiError_1.ApiError(500, "Failed to generate job embedding");
    }
    // Save job with its embedding.
    const job = yield job_model_1.Job.create(Object.assign(Object.assign({}, jobData), { client: new mongoose_1.Types.ObjectId(clientId), embeddings: embeddings }));
    return job;
});
exports.createJob = createJob;
// Get jobs belonging to the authenticated client.
const getMyJobs = (clientId_1, ...args_1) => __awaiter(void 0, [clientId_1, ...args_1], void 0, function* (clientId, options = {}) {
    (0, sharedUtil_1.validateObjectId)(clientId, 'client ID');
    const limit = (0, sharedUtil_1.getPaginationLimit)(options.limit);
    const cursor = (0, sharedUtil_1.decodeCursor)(options.cursor);
    const filter = {
        client: new mongoose_1.Types.ObjectId(clientId),
    };
    if (cursor) {
        Object.assign(filter, (0, sharedUtil_1.buildCursorFilter)(cursor));
    }
    const jobs = yield job_model_1.Job.find(filter).populate("category", "name")
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1);
    return (0, sharedUtil_1.getPaginationResult)(jobs, limit);
});
exports.getMyJobs = getMyJobs;
// Browse open jobs as a provider.
const getOpenJobs = (providerId_1, ...args_1) => __awaiter(void 0, [providerId_1, ...args_1], void 0, function* (providerId, options = {}) {
    const limit = (0, sharedUtil_1.getPaginationLimit)(options.limit);
    const cursor = (0, sharedUtil_1.decodeCursor)(options.cursor);
    const filter = {
        status: "OPEN",
    };
    if (cursor) {
        Object.assign(filter, (0, sharedUtil_1.buildCursorFilter)(cursor));
    }
    const jobs = yield job_model_1.Job.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate("client", "name avatar")
        .populate("category", "name");
    // Get IDs of the fetched jobs.
    const jobIds = jobs.map((job) => job._id);
    // Find proposals submitted by this provider for these jobs.
    const proposals = yield proposal_model_1.default.find({
        provider: providerId,
        job: { $in: jobIds },
    }).select("job");
    // Create a Set containing job IDs that already have proposals.
    const appliedJobIds = new Set(proposals.map((proposal) => proposal.job.toString()));
    // Add hasApplied to each job.
    const jobsWithApplicationStatus = jobs.map((job) => (Object.assign(Object.assign({}, job.toObject()), { hasApplied: appliedJobIds.has(job._id.toString()) })));
    return (0, sharedUtil_1.getPaginationResult)(jobsWithApplicationStatus, limit);
});
exports.getOpenJobs = getOpenJobs;
// Get a job by its ID.
const getJobById = (jobId) => __awaiter(void 0, void 0, void 0, function* () {
    (0, sharedUtil_1.validateObjectId)(jobId, 'job ID');
    const job = yield job_model_1.Job.findById(jobId).populate('client', 'name avatar').populate('category', 'name');
    if (!job) {
        throw new ApiError_1.ApiError(404, 'Job not found');
    }
    return job;
});
exports.getJobById = getJobById;
// Update a job belonging to the client.
// Only open jobs can be edited.
const updateJob = (clientId, jobId, updates) => __awaiter(void 0, void 0, void 0, function* () {
    (0, sharedUtil_1.validateObjectId)(clientId, 'client ID');
    (0, sharedUtil_1.validateObjectId)(jobId, 'job ID');
    const job = yield job_model_1.Job.findOne({
        _id: jobId,
        client: clientId,
    });
    if (!job) {
        throw new ApiError_1.ApiError(404, 'Job not found');
    }
    if (job.status !== 'OPEN') {
        throw new ApiError_1.ApiError(400, 'Only open jobs can be edited');
    }
    // Assign only permitted fields, never client or status.
    const allowedFields = [
        'title',
        'description',
        'category',
        'skills',
        'budgetType',
        'budgetMin',
        'budgetMax',
        'deadline',
    ];
    for (const field of allowedFields) {
        if (updates[field] !== undefined) {
            job[field] = updates[field];
        }
    }
    yield job.save({ validateModifiedOnly: true });
    return job;
});
exports.updateJob = updateJob;
// Cancel a job belonging to the client.
const cancelJob = (clientId, jobId) => __awaiter(void 0, void 0, void 0, function* () {
    (0, sharedUtil_1.validateObjectId)(clientId, 'client ID');
    (0, sharedUtil_1.validateObjectId)(jobId, 'job ID');
    const job = yield job_model_1.Job.findOne({
        _id: jobId,
        client: clientId,
    });
    if (!job) {
        throw new ApiError_1.ApiError(404, 'Job not found');
    }
    if (job.status !== 'OPEN') {
        throw new ApiError_1.ApiError(400, 'Only open jobs can be cancelled');
    }
    job.status = 'CANCELLED';
    yield job.save();
    return job;
});
exports.cancelJob = cancelJob;
