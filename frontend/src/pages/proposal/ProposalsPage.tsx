
import { useMemo, useState } from "react";
import { Button, Empty, Skeleton, Alert } from "antd";
import { RefreshCw } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import ProposalStats from "@/components/proposal/getMyProposals/ProposalStats";
import ProposalFilters from "@/components/proposal/getMyProposals/ProposalFilters";
import ProposalCard from "@/components/proposal/getMyProposals/ProposalCard";

import type { ProposalStatusFilter } from "@/types/proposal.types";

// Reuse the proposal type expected by your existing card
type Proposal = ComponentProps<typeof ProposalCard>["proposal"];

interface ProposalsPageProps {
  query: {
    data?: { data?: Proposal[] };
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    refetch: () => unknown;
  };

  title: string;
  description: string;
  emptyTitle: string;
  emptyDescription: string;

  renderProposal: (proposal: Proposal) => ReactNode;
}

const ProposalsPage = ({
  query,
  title,
  description,
  emptyTitle,
  emptyDescription,
  renderProposal,
}: ProposalsPageProps) => {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = query;

  const [search, setSearch] = useState("");
  const [status, setStatus] =
    useState<ProposalStatusFilter>("ALL");

  const proposals = data?.data ?? [];

  // Statistics
  const stats = useMemo(() => ({
    total: proposals.length,

    pending: proposals.filter(
      (p) => p.status.toUpperCase() === "PENDING"
    ).length,

    accepted: proposals.filter(
      (p) => p.status.toUpperCase() === "ACCEPTED"
    ).length,

    rejected: proposals.filter(
      (p) => p.status.toUpperCase() === "REJECTED"
    ).length,

    withdrawn: proposals.filter(
      (p) => p.status.toUpperCase() === "WITHDRAWN"
    ).length,
  }), [proposals]);

  // Search and status filtering
  const filteredProposals = useMemo(() => {
    return proposals.filter((proposal) => {
      const matchesSearch = (
        proposal.job?.title ?? ""
      )
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        status === "ALL" ||
        proposal.status.toUpperCase() === status;

      return matchesSearch && matchesStatus;
    });
  }, [proposals, search, status]);

  // Loading
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton active paragraph={{ rows: 1 }} />

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton.Button
              key={index}
              active
              block
              style={{ height: 100 }}
            />
          ))}
        </div>

        <Skeleton active paragraph={{ rows: 4 }} />
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    );
  }

  // Error
  if (isError) {
    return (
      <Alert
        type="error"
        showIcon
        title="Unable to load proposals"
        description="Something went wrong while retrieving proposals."
        action={
          <Button
            icon={<RefreshCw size={15} />}
            onClick={() => refetch()}
          >
            Retry
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {title}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {description}
          </p>
        </div>

        <Button
          icon={<RefreshCw size={15} />}
          onClick={() => refetch()}
          loading={isFetching}
        >
          Refresh
        </Button>
      </div>

      {/* Statistics */}
      <ProposalStats stats={stats} />

      {/* Filters */}
      <div className="space-y-4">
        <ProposalFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
        />

        {/* Results count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {filteredProposals.length} of{" "}
            {proposals.length} proposals
          </p>
        </div>

        {/* Proposal list */}
        {filteredProposals.length === 0 ? (
          <div className="rounded-xl border border-dashed py-12">
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              imageStyle={{ height: 65 }}
              description={
                <div>
                  <p className="font-medium">
                    {proposals.length === 0
                      ? emptyTitle
                      : "No matching proposals found"}
                  </p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {proposals.length === 0
                      ? emptyDescription
                      : "Try changing your search or status filter."}
                  </p>
                </div>
              }
            />
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProposals.map((proposal) => (
              <div key={proposal._id} >
                {renderProposal(proposal)}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProposalsPage;
