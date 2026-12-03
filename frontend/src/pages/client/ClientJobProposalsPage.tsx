import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { skipToken } from '@reduxjs/toolkit/query';

import { Alert, Button, Card, Empty, message, Skeleton } from 'antd';

import { ArrowLeft, RefreshCw } from 'lucide-react';

import {
  useGetProposalsByJobQuery,
  useUpdateProposalStatusMutation,
} from '@/features/proposal/proposalApi';
import type {
  ClientJobProposalsPageProps,
  IGetAllProposalsByJobId,
  IGetProposalByJobId,
  IJobProposal,
  ProposalSortOption,
  ProposalStatusFilter,
} from '@/types/proposal.types';
import JobProposalHeader from '@/components/client/proposalsByJob/JobProposalHeader';
import ClientProposalStats from '@/components/client/proposalsByJob/ProposalStats';
import ClientProposalFilters from '@/components/client/proposalsByJob/ProposalFilters';
import ClientProposalCard from '@/components/client/proposalsByJob/ProposalCard';
import ClientProposalDetailsModal from '@/components/client/proposalsByJob/ProposalDetailsModal';
import { useGetJobByIdApiQuery } from '@/features/job/jobApi';
import GigDetailByGigIdForProposalPage from '@/components/proposal/getMyProposals/GigDetailByGigIdForProposalPage';

const ClientJobProposalsPage = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();

  // API call
  const { data, isLoading, isFetching, isError, refetch } = useGetProposalsByJobQuery(
    jobId ?? skipToken,
  );
  const { data: jobs } = useGetJobByIdApiQuery(jobId ?? skipToken);
  // Extract proposals
  const proposals: IGetAllProposalsByJobId['data'] = data?.data ?? [];
  console.log("Porposals: ",proposals)
  // Local UI state
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<ProposalStatusFilter>('ALL');

  const [sortBy, setSortBy] = useState<ProposalSortOption>('NEWEST');

  const [selectedProposal, setSelectedProposal] = useState<IGetProposalByJobId | null>(null);
  
  const [selectedProvider, setSelectedProvider] = useState<IJobProposal['provider'] | null>(null);

  // Statistics
  const stats = useMemo(
    () => ({
      total: proposals.length,

      pending: proposals.filter((p) => p.status === 'PENDING').length,

      accepted: proposals.filter((p) => p.status === 'ACCEPTED').length,

      rejected: proposals.filter((p) => p.status === 'REJECTED').length,
    }),
    [proposals],
  );

  // Search, filter and sort
  const filteredProposals = useMemo(() => {
    let result = proposals.filter((proposal) => {
      const matchesSearch = proposal.provider.name.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = activeFilter === 'ALL' || proposal.status === activeFilter;

      return matchesSearch && matchesStatus;
    });

    result.sort((a, b) => {
      if (sortBy === 'NEWEST') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      if (sortBy === 'OLDEST') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      if (sortBy === 'LOWEST_BUDGET') {
        return a.proposedBudget - b.proposedBudget;
      }

      if (sortBy === 'HIGHEST_BUDGET') {
        return b.proposedBudget - a.proposedBudget;
      }

      return 0;
    });

    return result;
  }, [proposals, search, activeFilter, sortBy]);

  const [onUpdateStatus] = useUpdateProposalStatusMutation();

  const handleStatusUpdate = async (proposalId: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      await onUpdateStatus?.({ proposalId, status }).unwrap();
      message.success(`Proposal ${status} successfully`);
      setSelectedProposal(null);
    } catch (error: any) {
      const errMessage = error.data.message || 'Failed to update the status';
      message.error(errMessage);
    }
  };
  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6 p-4 md:p-6">
        <Skeleton active paragraph={{ rows: 2 }} />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton.Button key={index} active block style={{ height: 100 }} />
          ))}
        </div>

        <Skeleton active paragraph={{ rows: 4 }} />
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="p-4 md:p-6">
        <Alert
          type="error"
          showIcon
          title="Unable to load proposals"
          description="Something went wrong while retrieving the proposals for this job."
          action={
            <Button icon={<RefreshCw size={15} />} onClick={() => refetch()}>
              Retry
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-7 p-4 md:p-6">
      {/* Back button */}

      <button
        type="button"
        onClick={() => navigate('/client/jobs')}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-900"
      >
        <ArrowLeft size={17} />
        Back to My Jobs
      </button>

      {/* Job header */}

      <JobProposalHeader job={jobs?.data} totalProposals={stats.total} />
     
      

      {/* Statistics */}

      <ClientProposalStats stats={stats} />

      {/* Proposal filters */}

      <div className="space-y-5">
        <ClientProposalFilters
          search={search}
          status={activeFilter}
          sortBy={sortBy}
          stats={stats}
          onSearchChange={setSearch}
          onStatusChange={setActiveFilter}
          onSortChange={setSortBy}
        />

        {/* Results count */}

        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing {filteredProposals.length} of {proposals.length} proposals
          </p>

          <Button icon={<RefreshCw size={15} />} onClick={() => refetch()} loading={isFetching}>
            Refresh
          </Button>
        </div>

        {/* Proposal cards */}

        {filteredProposals.length > 0 ? (
          <div className="space-y-4">
            {filteredProposals.map((proposal) => (
              <ClientProposalCard
                key={proposal._id}
                proposal={proposal}
                onViewDetails={setSelectedProposal}
                onUpdateStatus={handleStatusUpdate}
        
              />
            ))}
          </div>
        ) : (
          <Card className="rounded-2xl border border-dashed border-gray-300">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <div>
                  <p className="font-semibold text-gray-800">No proposals found</p>

                  <p className="mt-1 text-sm text-gray-500">
                    {search || activeFilter !== 'ALL'
                      ? 'Try changing your search or filters.'
                      : "You haven't received any proposals for this job yet."}
                  </p>
                </div>
              }
            />
          </Card>
        )}
      </div>

      {/* Proposal details modal */}

      <ClientProposalDetailsModal
        proposal={selectedProposal}
        onClose={() => setSelectedProposal(null)}
        onUpdateStatus={handleStatusUpdate}
      />
    </div>
  );
};

export default ClientJobProposalsPage;
