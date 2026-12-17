import { baseApi } from '@/api/baseApi';
import type { IApiResponse } from '@/types/job.types';

import type {
  ICreateDeadlineExtensionArgs,

  ICreateWorkSubmissionArgs,
  IDeadlineExtension,
  IOrder,
  IOrderDetails,
  IRequestRevisionRequest,
  IRespondToDeadlineExtensionRequest,

  IWorkSubmission,
} from '@/types/order.types';

export const orderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get all orders
    getAllOrders: builder.query<IApiResponse<IOrder[]>, void>({
      query: () => ({
        url: '/orders',
        method: 'GET',
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.data.map((order) => ({
                type: 'Order' as const,
                id: order._id,
              })),
              { type: 'Order' as const, id: 'LIST' },
            ]
          : [{ type: 'Order' as const, id: 'LIST' }],
    }),

    // Get a single order by ID
    getOrderById: builder.query<IApiResponse<IOrderDetails>, string>({
      query: (orderId) => ({
        url: `/orders/${orderId}`,
        method: 'GET',
      }),

      providesTags: (_result, _error, orderId) => [{ type: 'Order', id: orderId }],
    }),

    // Create deadline extension
    createDeadlineExtension: builder.mutation<
      IApiResponse<IDeadlineExtension>,
      ICreateDeadlineExtensionArgs
    >({
      query: ({ orderId, data }) => ({
        url: `/orders/${orderId}/deadline-extensions`,
        method: 'POST',
        body: data,
      }),

      invalidatesTags: (_result, error, { orderId }) =>
        error
          ? []
          : [
              { type: 'Order', id: orderId },
              { type: 'Order', id: 'LIST' },
            ],
    }),

    // Accept delivery
    acceptDelivery: builder.mutation<IApiResponse<IOrder>, string>({
      query: (orderId) => ({
        url: `/orders/${orderId}/accept-delivery`,
        method: 'PATCH',
      }),

      invalidatesTags: (_result, error, orderId) =>
        error
          ? []
          : [
              { type: 'Order', id: orderId },
              { type: 'Order', id: 'LIST' },
            ],
    }),

    // Request revision
    requestRevision: builder.mutation<
      IApiResponse<IOrder>,
      {
        orderId: string;
        data: IRequestRevisionRequest;
      }
    >({
      query: ({ orderId, data }) => ({
        url: `/orders/${orderId}/request-revision`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, error, { orderId }) =>
        error
          ? []
          : [
              { type: 'Order', id: orderId },
              { type: 'Order', id: 'LIST' },
            ],
    }),

    // Respond to deadline extension
    respondToDeadlineExtension: builder.mutation<
      IApiResponse<IDeadlineExtension>,
      {
        orderId: string;
        extensionId: string;
        data: IRespondToDeadlineExtensionRequest;
      }
    >({
      query: ({ orderId, extensionId, data }) => ({
        url: `/orders/${orderId}/deadline-extensions/${extensionId}/respond`,
        method: 'PATCH',
        body: data,
      }),

      invalidatesTags: (_result, error, { orderId }) =>
        error
          ? []
          : [
              { type: 'Order', id: orderId },
              { type: 'Order', id: 'LIST' },
            ],
    }),

    // Create work submission
    createWorkSubmission: builder.mutation<
      IApiResponse<IWorkSubmission>,
      ICreateWorkSubmissionArgs
    >({
      query: ({ orderId, formData }) => ({
        url: `/orders/${orderId}/submissions`,
        method: 'POST',
        body: formData,
      }),

      invalidatesTags: (_result, error, { orderId }) =>
        error
          ? []
          : [
              { type: 'Order', id: orderId },
              { type: 'Order', id: 'LIST' },
            ],
    }),
    
  }),
});

export const {
  useGetAllOrdersQuery,
  useGetOrderByIdQuery,
  useCreateDeadlineExtensionMutation,
  useAcceptDeliveryMutation,
  useRequestRevisionMutation,
  useRespondToDeadlineExtensionMutation,
  useCreateWorkSubmissionMutation,
} = orderApi;
