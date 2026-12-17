
import { baseApi } from "@/api/baseApi";
import type { IApiResponse } from "@/types/job.types";
import type { IGetClientProfileResponse, IGetProviderProfileResponse } from "@/types/profile.types";
import type { IProviderProfile } from "@/types/proposal.types";



export const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get client profile
    getClientProfile: builder.query<
      IGetClientProfileResponse,
      string
    >({
      query: (clientId) => ({
        url: `/users/client/${clientId}/profile`,
        method: "GET",
      }),
    }),

    // Get provider profile
     getProviderProfile: builder.query<
      IApiResponse<IProviderProfile>,
      string
    >({
      query: (providerId) => ({
        url: `/users/provider/${providerId}/profile`,
        method: "GET",
      }),
    }),
    
  }),
});

export const {
  useGetClientProfileQuery,
  useGetProviderProfileQuery,
} = profileApi;
