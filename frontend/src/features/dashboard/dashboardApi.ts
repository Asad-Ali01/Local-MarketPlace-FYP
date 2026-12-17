
import { baseApi } from "@/api/baseApi";
import type { IGetClientDashboardResponse, IGetProviderDashboardResponse } from "@/types/dashboard.types";


export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClientDashboard: builder.query<
      IGetClientDashboardResponse,
      void
    >({
      query: () => ({
        url: "/users/client/dashboard",
        method: "GET",
      }),
    }),
      getProviderDashboard: builder.query<
      IGetProviderDashboardResponse,
      void
    >({
      query: () => ({
        url: "/users/provider/dashboard",
        method: "GET",
      }),
    }),
  }),
});

export const {
  useGetClientDashboardQuery,
  useGetProviderDashboardQuery
} = dashboardApi;
