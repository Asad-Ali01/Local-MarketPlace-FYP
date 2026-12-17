import { baseApi } from '@/api/baseApi';
import { jobApi } from '@/features/job/jobApi';

import type { IApiResponse } from '@/types/job.types';
import type {
  ICreateProposalRequest,
  IGetAllMyProposal,
  IGetAllProposalsByJobId,
  IGetSingleProposal,
  IProposal,
  IProviderProfile,
} from '@/types/proposal.types';

interface ISubmitProposalArgs {
  jobId: string;
  data: ICreateProposalRequest;
}

export const proposalApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Submit a proposal
    submitProposal: builder.mutation<IApiResponse<IProposal>, ISubmitProposalArgs>({
      query: ({ jobId, data }) => ({
        url: `/proposals/${jobId}`,
        method: 'POST',
        body: data,
      }),

      invalidatesTags: [{ type: 'Job', id: 'MY_PROPOSALS' }],
    }),

    // Get all proposals submitted by the logged-in provider
    getMyProposalsProvider: builder.query<IApiResponse<IGetAllMyProposal[]>, void>({
      query: () => ({
        url: '/proposals/my-proposals',
        method: 'GET',
      }),

      providesTags: [{ type: 'Job', id: 'MY_PROPOSALS' }],
    }),
     getMyProposalsClient: builder.query<IApiResponse<IGetAllMyProposal[]>, void>({
      query: () => ({
        url: '/proposals/received-proposals',
        method: 'GET',
      }),

      providesTags: [{ type: 'Job', id: 'MY_PROPOSALS' }],
    }),
    withdrawProposal: builder.mutation<void, string>({
      query: (proposalId) => ({
        url: `/proposals/${proposalId}/withdraw`,
        method: 'PATCH',
      }),
      invalidatesTags: [{ type: 'Job', id: 'MY_PROPOSALS' }],
    }),

    getSingleProposal: builder.query<IApiResponse<IGetSingleProposal>, string>({
      query: (proposalId) => ({
        url: `/proposals/${proposalId}`,
        method: 'GET',
      }),
    }),
    getProposalsByJob: builder.query<IGetAllProposalsByJobId, string>({
      query: (jobId) => ({
        url: `/proposals/job/${jobId}`,
        method: 'GET',
      }),
      providesTags: ['Proposals'],
    }),

    updateProposalStatus: builder.mutation<
      IApiResponse<IProposal>,
      {
        proposalId: string;
        status: 'ACCEPTED' | 'REJECTED';
      }
    >({
      query: ({ proposalId, status }) => ({
        url: `/proposals/${proposalId}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Proposals', 'Job'],
    }),
     
  }),
});

export const {
  useSubmitProposalMutation,
  useGetMyProposalsProviderQuery,
  useWithdrawProposalMutation,
  useGetSingleProposalQuery,
  useGetProposalsByJobQuery,
  useUpdateProposalStatusMutation,
  useGetMyProposalsClientQuery
} = proposalApi;
