import { baseApi } from '@/api/baseApi';
import type { IApiResponse } from '@/types/job.types';
import type {
  ICreateReviewArgs,
  IGetProviderReviewsResponse,
  IProviderReviewsResponse,
  IReview,
  IUpdateReviewArgs,
} from '@/types/review.types';

export const reviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Create review for an order
    createReview: builder.mutation<IApiResponse<IReview>, ICreateReviewArgs>({
      query: ({ orderId, data }) => ({
        url: `/reviews/${orderId}`,
        method: 'POST',
        body: data,
      }),

      invalidatesTags: (_result, error, { orderId }) =>
        error
          ? []
          : [
              { type: 'Order', id: orderId },
              { type: 'Review', id: orderId },
              { type: 'Review', id: 'LIST' },
            ],
    }),

    // Update an existing review
    updateReview: builder.mutation<IApiResponse<IReview>, IUpdateReviewArgs>({
      query: ({ reviewId, data }) => ({
        url: `/reviews/${reviewId}`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, error) =>
        error
          ? []
          : [
              { type: 'Review', id: 'LIST' },
              { type: 'Order', id: 'LIST' },
            ],
    }),

    // Fetch review associated with an order
    getOrderReviews: builder.query<IApiResponse<IReview>, string>({
      query: (orderId) => ({
        url: `/reviews/${orderId}`,
        method: 'GET',
      }),

      providesTags: (_result, _error, orderId) => [{ type: 'Review', id: orderId }],
    }),

    // Fetch paginated reviews for a provider
    getProviderReviews: builder.query<
      IApiResponse<IProviderReviewsResponse>,
      { providerId: string; page?: number; limit?: number }
    >({
      query: ({ providerId, page = 1, limit = 10 }) => ({
        url: `/reviews/provider/${providerId}`,
        method: 'GET',
        params: { page, limit },
      }),

      providesTags: (_result, _error, { providerId }) => [
        { type: 'Review', id: providerId },
        { type: 'Review', id: 'LIST' },
      ],
    }),
    // Delete a review (admin only)
    deleteReview: builder.mutation<IApiResponse<IReview>, string>({
      query: (reviewId) => ({
        url: `/reviews/${reviewId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, error) => (error ? [] : [{ type: 'Review', id: 'LIST' }]),
    }),

    getGigReviews: builder.query<
      IApiResponse<IGetProviderReviewsResponse>,
      { gigId: string; page?: number; limit?: number }
    >({
      query: ({ gigId, page = 1, limit = 10 }) => ({
        url: `/reviews/gig/${gigId}`,
        params: { page, limit },
      }),

      providesTags: (result, _error, { gigId }) => [
        { type: 'Review', id: gigId },
        { type: 'Review', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useGetOrderReviewsQuery,
  useGetProviderReviewsQuery,
  useDeleteReviewMutation,
  useGetGigReviewsQuery
} = reviewApi;
