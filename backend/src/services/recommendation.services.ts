
import { Types } from "mongoose";
import { Job } from "../models/job.model";
import { Gig } from "../models/gig.model";
import { ApiError } from "../utils/ApiError";
import Recommendation from "../models/recommendation.model";
import Proposal from "../models/proposal.model";

// ---------------------------------------------
// Recommendation configuration
// ---------------------------------------------

const MAX_CANDIDATES = 500;
const MAX_RECOMMENDATIONS = 20;
const CACHE_DURATION = 24 * 60 * 60 * 1000;

// Minimum semantic similarity required before a candidate is recommended.
const MIN_SEMANTIC_SCORE = 65;

// ---------------------------------------------
// 1. Calculate cosine similarity
// ---------------------------------------------

const cosineSimilarity = (
  vectorA: number[],
  vectorB: number[],
): number => {
  if (
    !vectorA?.length ||
    !vectorB?.length ||
    vectorA.length !== vectorB.length
  ) {
    return 0;
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];

    magnitudeA += vectorA[i] * vectorA[i];
    magnitudeB += vectorB[i] * vectorB[i];
  }

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  const similarity =
    dotProduct /
    (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));

  return Math.max(0, Math.min(1, similarity)) * 100;
};

// ---------------------------------------------
// 2. Calculate budget compatibility
// ---------------------------------------------

const calculateBudgetScore = (
  budgetMin: number,
  budgetMax: number,
  startingPrice: number | undefined,
): number => {
  if (
    startingPrice === null ||
    startingPrice === undefined ||
    !Number.isFinite(budgetMin) ||
    !Number.isFinite(budgetMax)
  ) {
    return 50;
  }

  if (
    startingPrice >= budgetMin &&
    startingPrice <= budgetMax
  ) {
    return 100;
  }

  const distance =
    startingPrice < budgetMin
      ? budgetMin - startingPrice
      : startingPrice - budgetMax;

  const referenceBudget = Math.max(budgetMax, 1);

  const score =
    100 - (distance / referenceBudget) * 100;

  return Math.max(0, Math.min(100, score));
};

// ---------------------------------------------
// 3. Calculate final recommendation score
// ---------------------------------------------

const calculateFinalScore = (
  semanticScore: number,
  budgetScore: number,
): number => {
  const finalScore =
    semanticScore * 0.85 +
    budgetScore * 0.15;

  return Number(finalScore.toFixed(2));
};

// ---------------------------------------------
// 4. Calculate cache expiration
// ---------------------------------------------

const getCacheExpiration = () => {
  const generatedAt = new Date();

  const expiresAt = new Date(
    generatedAt.getTime() + CACHE_DURATION,
  );

  return { generatedAt, expiresAt };
};

// =====================================================
// CLIENT: JOB -> RECOMMENDED GIGS
// =====================================================

export const getJobRecommendationsService = async (
  jobId: string,
  clientId: Types.ObjectId,
) => {
  // -------------------------------------------
  // Step 1: Validate IDs
  // -------------------------------------------

  if (!Types.ObjectId.isValid(jobId)) {
    throw new ApiError(400, "Invalid job ID");
  }

  if (!Types.ObjectId.isValid(clientId)) {
    throw new ApiError(400, "Invalid client ID");
  }

  const jobObjectId = new Types.ObjectId(jobId);
  const clientObjectId = new Types.ObjectId(clientId);

  // -------------------------------------------
  // Step 2: Find client's open Job
  // -------------------------------------------

  const job = await Job.findOne({
    _id: jobObjectId,
    client: clientObjectId,
    status: "OPEN",
  }).select("+embeddings");

  if (!job) {
    throw new ApiError(
      404,
      "Job not found or you are not authorized to access it",
    );
  }

  if (!job.embeddings?.length) {
    throw new ApiError(
      400,
      "Job embedding is not available. Please update your job.",
    );
  }

  // -------------------------------------------
  // Step 3: Check existing recommendations
  // -------------------------------------------

  const existingRecommendation = await Recommendation.findOne({
    client: clientObjectId,
    job: jobObjectId,
    expiresAt: { $gt: new Date() },
  })
    .populate({
      path: "recommendedGigs.gig",
      populate: [
        { path: "provider", select: "name" },
        { path: "subCategory", select: "name" },
      ],
    })
    .lean();

  if (existingRecommendation) {
    const cachedRecommendations =
      existingRecommendation.recommendedGigs
        ?.map((item) => {
          if (!item.gig) return null;

          return {
            ...item.gig,
            score: item.score,
            breakdown: item.breakdown,
          };
        })
        .filter((item) => item !== null) ?? [];

    return {
      job: {
        _id: job._id,
        title: job.title,
      },
      totalRecommendations: cachedRecommendations.length,
      recommendations: cachedRecommendations,
    };
  }

  // -------------------------------------------
  // Step 4: Find candidate published Gigs
  // -------------------------------------------

  const candidateGigs = await Gig.find({
    status: "published",
  })
    .select("+embeddings")
    .sort({ createdAt: -1 })
    .limit(MAX_CANDIDATES);

  // -------------------------------------------
  // Step 5: Calculate recommendation scores
  // -------------------------------------------

  const recommendations: {
    gigId: Types.ObjectId;
    score: number;
    breakdown: {
      semantic: number;
      budget: number;
    };
  }[] = [];

  for (const gig of candidateGigs) {
    if (
      !gig.embeddings?.length ||
      gig.embeddings.length !== job.embeddings.length
    ) {
      continue;
    }

    const semanticScore = cosineSimilarity(
      job.embeddings,
      gig.embeddings,
    );

    // Skip gigs that are not semantically relevant to this job.
    if (semanticScore < MIN_SEMANTIC_SCORE) {
      continue;
    }

    const budgetScore = calculateBudgetScore(
      job.budgetMin,
      job.budgetMax,
      gig.startingPrice,
    );

    const finalScore = calculateFinalScore(
      semanticScore,
      budgetScore,
    );

    recommendations.push({
      gigId: gig._id,
      score: finalScore,
      breakdown: {
        semantic: Number(semanticScore.toFixed(2)),
        budget: Number(budgetScore.toFixed(2)),
      },
    });
  }

  // -------------------------------------------
  // Step 6: Sort and select top recommendations
  // -------------------------------------------

  recommendations.sort((a, b) => b.score - a.score);

  const topRecommendations = recommendations.slice(
    0,
    MAX_RECOMMENDATIONS,
  );

  // -------------------------------------------
  // Step 7: Save recommendations in MongoDB
  // -------------------------------------------

  const { generatedAt, expiresAt } = getCacheExpiration();

  await Recommendation.findOneAndUpdate(
    {
      client: clientObjectId,
      job: jobObjectId,
    },
    {
      $set: {
        recommendedGigs: topRecommendations.map((item) => ({
          gig: item.gigId,
          score: item.score,
          breakdown: item.breakdown,
        })),
        generatedAt,
        expiresAt,
      },
      $setOnInsert: {
        client: clientObjectId,
        job: jobObjectId,
      },
      $unset: {
        recommendedJobs: 1,
        provider: 1,
        gig: 1,
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    },
  );

  // -------------------------------------------
  // Step 8: Handle empty recommendations
  // -------------------------------------------

  if (!topRecommendations.length) {
    return {
      job: {
        _id: job._id,
        title: job.title,
      },
      totalRecommendations: 0,
      recommendations: [],
    };
  }

  // -------------------------------------------
  // Step 9: Fetch populated Gig details
  // -------------------------------------------

  const recommendedGigIds = topRecommendations.map(
    (item) => item.gigId,
  );

  const populatedGigs = await Gig.find({
    _id: { $in: recommendedGigIds },
    status: "published",
  })
    .populate("provider", "name")
    .populate("subCategory", "name")
    .lean();

  // -------------------------------------------
  // Step 10: Preserve recommendation ranking
  // -------------------------------------------

  const gigMap = new Map(
    populatedGigs.map((gig) => [
      gig._id.toString(),
      gig,
    ]),
  );

  const finalRecommendations = topRecommendations
    .map((recommendation) => {
      const gig = gigMap.get(
        recommendation.gigId.toString(),
      );

      if (!gig) return null;

      return {
        ...gig,
        score: recommendation.score,
        breakdown: recommendation.breakdown,
      };
    })
    .filter((item) => item !== null);

  // -------------------------------------------
  // Step 11: Return response
  // -------------------------------------------

  return {
    job: {
      _id: job._id,
      title: job.title,
    },
    totalRecommendations: finalRecommendations.length,
    recommendations: finalRecommendations,
  };
};

// =====================================================
// PROVIDER: GIG -> RECOMMENDED JOBS
// =====================================================


export const getGigRecommendationsService = async (
  gigId: string,
  providerId: Types.ObjectId,
) => {
  // Step 1: Validate IDs

  if (!Types.ObjectId.isValid(gigId)) {
    throw new ApiError(400, "Invalid gig ID");
  }

  if (!Types.ObjectId.isValid(providerId)) {
    throw new ApiError(400, "Invalid provider ID");
  }

  const gigObjectId = new Types.ObjectId(gigId);
  const providerObjectId = new Types.ObjectId(providerId);

  // Step 2: Find provider's published Gig

  const gig = await Gig.findOne({
    _id: gigObjectId,
    provider: providerObjectId,
    status: "published",
  }).select("+embeddings");

  if (!gig) {
    throw new ApiError(
      404,
      "Gig not found or you are not authorized to access it",
    );
  }

  if (!gig.embeddings?.length) {
    throw new ApiError(
      400,
      "Gig embedding is not available. Please update your Gig.",
    );
  }

  // Reusable helper: Attach application status to Jobs

  const attachApplicationStatus = async (jobs: any[]) => {
    if (!jobs.length) return [];

    const jobIds = jobs.map((job) => job._id);

    const existingProposals = await Proposal.find({
      provider: providerObjectId,
      job: { $in: jobIds },
    })
      .select("job")
      .lean();

    const appliedJobIds = new Set(
      existingProposals.map((proposal) => proposal.job.toString()),
    );

    return jobs.map((job) => ({
      ...job,
      hasApplied: appliedJobIds.has(job._id.toString()),
    }));
  };

  // Step 3: Check existing recommendations

  const existingRecommendation = await Recommendation.findOne({
    provider: providerObjectId,
    gig: gigObjectId,
    expiresAt: { $gt: new Date() },
  })
    .populate({
      path: "recommendedJobs.job",
      populate: {
        path: "client",
        select: "name",
      },
    })
    .lean();

  if (existingRecommendation) {
    const cachedRecommendations =
      existingRecommendation.recommendedJobs
        ?.map((item) => {
          if (!item.job) return null;

          return {
            ...item.job,
            score: item.score,
            breakdown: item.breakdown,
          };
        })
        .filter((item) => item !== null) ?? [];

    // Important: Calculate fresh application status even for cached Jobs
    const jobsWithApplicationStatus =
      await attachApplicationStatus(cachedRecommendations);

    return {
      gig: {
        _id: gig._id,
        title: gig.title,
      },
      totalRecommendations: jobsWithApplicationStatus.length,
      recommendations: jobsWithApplicationStatus,
    };
  }

  // Step 4: Find candidate OPEN Jobs

  const candidateJobs = await Job.find({
    status: "OPEN",
  })
    .select("+embeddings")
    .sort({ createdAt: -1 })
    .limit(MAX_CANDIDATES);

  // Step 5: Calculate recommendation scores

  const recommendations: {
    jobId: Types.ObjectId;
    score: number;
    breakdown: {
      semantic: number;
      budget: number;
    };
  }[] = [];

  for (const job of candidateJobs) {
    if (
      !job.embeddings?.length ||
      job.embeddings.length !== gig.embeddings.length
    ) {
      continue;
    }

    const semanticScore = cosineSimilarity(
      gig.embeddings,
      job.embeddings,
    );

    // Skip jobs that are not semantically relevant to this gig.
    if (semanticScore < MIN_SEMANTIC_SCORE) {
      continue;
    }

    const budgetScore = calculateBudgetScore(
      job.budgetMin,
      job.budgetMax,
      gig.startingPrice,
    );

    const finalScore = calculateFinalScore(
      semanticScore,
      budgetScore,
    );

    recommendations.push({
      jobId: job._id,
      score: finalScore,
      breakdown: {
        semantic: Number(semanticScore.toFixed(2)),
        budget: Number(budgetScore.toFixed(2)),
      },
    });
  }

  // Step 6: Sort and select top recommendations

  recommendations.sort((a, b) => b.score - a.score);

  const topRecommendations = recommendations.slice(
    0,
    MAX_RECOMMENDATIONS,
  );

  // Step 7: Save recommendations in MongoDB

  const { generatedAt, expiresAt } = getCacheExpiration();

  await Recommendation.findOneAndUpdate(
    {
      provider: providerObjectId,
      gig: gigObjectId,
    },
    {
      $set: {
        recommendedJobs: topRecommendations.map((item) => ({
          job: item.jobId,
          score: item.score,
          breakdown: item.breakdown,
        })),
        generatedAt,
        expiresAt,
      },
      $setOnInsert: {
        provider: providerObjectId,
        gig: gigObjectId,
      },
      $unset: {
        recommendedGigs: 1,
        client: 1,
        job: 1,
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    },
  );

  // Step 8: Handle empty recommendations

  if (!topRecommendations.length) {
    return {
      gig: {
        _id: gig._id,
        title: gig.title,
      },
      totalRecommendations: 0,
      recommendations: [],
    };
  }

  // Step 9: Fetch populated Job details

  const recommendedJobIds = topRecommendations.map(
    (item) => item.jobId,
  );

  const populatedJobs = await Job.find({
    _id: { $in: recommendedJobIds },
    status: "OPEN",
  })
    .populate("client", "name")
    .lean();

  // Step 10: Preserve recommendation ranking

  const jobMap = new Map(
    populatedJobs.map((job) => [
      job._id.toString(),
      job,
    ]),
  );

  const finalRecommendations = topRecommendations
    .map((recommendation) => {
      const job = jobMap.get(
        recommendation.jobId.toString(),
      );

      if (!job) return null;

      return {
        ...job,
        score: recommendation.score,
        breakdown: recommendation.breakdown,
      };
    })
    .filter((item) => item !== null);

  // Step 11: Attach application status

  const jobsWithApplicationStatus =
    await attachApplicationStatus(finalRecommendations);

  // Step 12: Return response

  return {
    gig: {
      _id: gig._id,
      title: gig.title,
    },
    totalRecommendations: jobsWithApplicationStatus.length,
    recommendations: jobsWithApplicationStatus,
  };
};
