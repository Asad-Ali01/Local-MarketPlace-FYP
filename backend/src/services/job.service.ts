import { Types } from "mongoose";
import { Job } from "../models/job.model";
import { CreateJobInput, JobPaginationOptions, JobStatus, UpdateJobInput } from "../types/job.types";
import { buildCursorFilter, getPaginationLimit, getPaginationResult, decodeCursor, validateObjectId } from "../utils/sharedUtil";
import { ApiError } from "../utils/ApiError";
import Proposal, { IProposal } from "../models/proposal.model";
import { generateEmbedding } from "../utils/embedding";


// Create a job for the authenticated client.
export const createJob = async (
  clientId: string,
  jobData: CreateJobInput,
) => {
  validateObjectId(clientId, "client ID");

  const { title, description, skills, category } = jobData;

  // Prepare text for embedding generation.
  const embeddingText = `
    Title: ${title}
    Description: ${description}
    Skills: ${skills.join(", ")}
    Category: ${category.toString()}
  `;

  // Generate Gemini embedding.
  const embeddings = await generateEmbedding(embeddingText);

  if (embeddings.length === 0) {
    throw new ApiError(500, "Failed to generate job embedding");
  }

  // Save job with its embedding.
  const job = await Job.create({
    ...jobData,
    client: new Types.ObjectId(clientId),
    embeddings: embeddings,
  });

  return job;
};

// Get jobs belonging to the authenticated client.
export const getMyJobs = async (
  clientId: string,
  options: JobPaginationOptions = {},
) => {
  validateObjectId(clientId, 'client ID');

  const limit = getPaginationLimit(options.limit);
  const cursor = decodeCursor(options.cursor);

  const filter: Record<string, unknown> = {
    client: new Types.ObjectId(clientId),
  };

  if (cursor) {
    Object.assign(filter, buildCursorFilter(cursor));
  }

  const jobs = await Job.find(filter).populate("category","name")
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1);

  return getPaginationResult(jobs, limit);
};
// Browse open jobs as a provider.
export const getOpenJobs = async (
  providerId: string,
  options: JobPaginationOptions = {},
) => {
  const limit = getPaginationLimit(options.limit);
  const cursor = decodeCursor(options.cursor);

  const filter: Record<string, any> = {
    status: "OPEN",
  };

  if (cursor) {
    Object.assign(filter, buildCursorFilter(cursor));
  }

  const jobs = await Job.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .populate("client", "name avatar")
    .populate("category", "name");

  // Get IDs of the fetched jobs.
  const jobIds = jobs.map((job) => job._id);

  // Find proposals submitted by this provider for these jobs.
  const proposals = await Proposal.find({
    provider: providerId,
    job: { $in: jobIds },
  }).select("job");

  // Create a Set containing job IDs that already have proposals.
  const appliedJobIds = new Set(
    proposals.map((proposal) => proposal.job.toString()),
  );

  // Add hasApplied to each job.
  const jobsWithApplicationStatus = jobs.map((job) => ({
    ...job.toObject(),
    hasApplied: appliedJobIds.has(job._id.toString()),
  }));

  return getPaginationResult(jobsWithApplicationStatus, limit);
};

// Get a job by its ID.
export const getJobById = async (jobId: string) => {
  validateObjectId(jobId, 'job ID');

  const job = await Job.findById(jobId).populate(
    'client',
    'name avatar',
  ).populate('category','name');

  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  return job;
};

// Update a job belonging to the client.
// Only open jobs can be edited.
export const updateJob = async (
  clientId: string,
  jobId: string,
  updates: UpdateJobInput,
) => {
  validateObjectId(clientId, 'client ID');
  validateObjectId(jobId, 'job ID');

  const job = await Job.findOne({
    _id: jobId,
    client: clientId,
  });

  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (job.status !== 'OPEN') {
    throw new ApiError(400, 'Only open jobs can be edited');
  }

  // Assign only permitted fields, never client or status.
  const allowedFields: (keyof UpdateJobInput)[] = [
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
      (job as any)[field] = updates[field];
    }
  }

await job.save({ validateModifiedOnly: true });

  return job;
};

// Cancel a job belonging to the client.
export const cancelJob = async (
  clientId: string,
  jobId: string,
) => {
  validateObjectId(clientId, 'client ID');
  validateObjectId(jobId, 'job ID');

  const job = await Job.findOne({
    _id: jobId,
    client: clientId,
  });

  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (job.status !== 'OPEN') {
    throw new ApiError(400, 'Only open jobs can be cancelled');
  }

  job.status = 'CANCELLED';

  await job.save();

  return job;
};

