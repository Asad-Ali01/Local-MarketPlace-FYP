import type { IGig } from "./gig.types";
import type { IJob } from "./job.types";

export interface IRecommendationBreakdown {
  semantic: number;
  budget: number;
}

export interface IRecommendedGig extends IGig {
  score: number;
  breakdown: IRecommendationBreakdown;
}

export interface IRecommendedJob extends IJob {
  score: number;
  breakdown: IRecommendationBreakdown;
    hasApplied: boolean;
}

// Client: Recommended Gigs for a Job
export interface IJobRecommendationsResponse {
  job: {
    _id: string;
    title: string;
  };
  totalRecommendations: number;
  recommendations: IRecommendedGig[];
}

// Provider: Recommended Jobs for a Gig
export interface IGigRecommendationsResponse {
  gig: {
    _id: string;
    title: string;
  };
  totalRecommendations: number;
  recommendations: IRecommendedJob[];
}