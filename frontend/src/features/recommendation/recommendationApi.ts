
import { baseApi } from "@/api/baseApi";
import type { IGigRecommendationsResponse, IJobRecommendationsResponse } from "../../types/recommendation.types";
import type { IApiResponse } from "@/types/job.types";

export const recommendationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getJobRecommendations: builder.query<
      IApiResponse<IJobRecommendationsResponse>,
      string
    >({
      query: (jobId) => ({
        url: `/recommendations/job/${jobId}/`,
        method: "GET",
      }),
    }),
     getGigRecommendations: builder.query<
      IApiResponse<IGigRecommendationsResponse>,
      string
    >({
      query: (gigId) => ({
        url: `/recommendations/gig/${gigId}/`,
        method: "GET",
      }),
    }),
  }),
});

export const { useGetJobRecommendationsQuery,useGetGigRecommendationsQuery } = recommendationApi;