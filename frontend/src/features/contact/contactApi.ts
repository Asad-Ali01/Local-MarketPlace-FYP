import { baseApi } from '@/api/baseApi';
import type {
  IContact,
  IContactPaginationResponse,
  IContactQueryParams,
  ICreateContactRequest,
  IUpdateContactStatusRequest,
} from '@/types/contact.types';
import type { IApiResponse } from '@/types/job.types';

export const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Submit contact inquiry (Public)
    createContact: builder.mutation<IApiResponse<IContact>, ICreateContactRequest>({
      query: (data) => ({
        url: '/contact',
        method: 'POST',
        body: data,
      }),
    }),

    // Get all contact inquiries (Admin)
    getAllContacts: builder.infiniteQuery<
      IApiResponse<IContactPaginationResponse>,
      IContactQueryParams,
      string | undefined
    >({
      query: ({ queryArg, pageParam }) => ({
        url: '/contact',
        params: {
          limit: queryArg?.limit ?? 10,
          ...(pageParam && { cursor: pageParam }),
        },
      }),

      infiniteQueryOptions: {
        initialPageParam: undefined,

        getNextPageParam: (lastPage) =>
          lastPage.data.hasMore ? lastPage.data.nextCursor : undefined,
      },

      providesTags: (result) =>
        result
          ? [
              ...result.pages.flatMap((page) =>
                page.data.results.map(({ _id }) => ({
                  type: 'Contact' as const,
                  id: _id,
                })),
              ),
              { type: 'Contact' as const, id: 'LIST' },
            ]
          : [{ type: 'Contact' as const, id: 'LIST' }],
    }),

    // Get inquiry by ID (Admin)
    getContactById: builder.query<IApiResponse<IContact>, string>({
      query: (contactId) => `/contact/${contactId}`,
      providesTags: (_result, _error, contactId) => [{ type: 'Contact', id: contactId }],
    }),

    // Update inquiry status (Admin)
    updateContactStatus: builder.mutation<IApiResponse<IContact>, IUpdateContactStatusRequest>({
      query: ({ contactId, status }) => ({
        url: `/contact/${contactId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { contactId }) => [
        { type: 'Contact', id: contactId },
        { type: 'Contact', id: 'LIST' },
      ],
    }),

    // Delete inquiry (Admin)
    deleteContact: builder.mutation<IApiResponse<null>, string>({
      query: (contactId) => ({
        url: `/contact/${contactId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, contactId) => [
        { type: 'Contact', id: contactId },
        { type: 'Contact', id: 'LIST' },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useCreateContactMutation,
useGetAllContactsInfiniteQuery,
  useGetContactByIdQuery,
  useUpdateContactStatusMutation,
  useDeleteContactMutation,
} = contactApi;
