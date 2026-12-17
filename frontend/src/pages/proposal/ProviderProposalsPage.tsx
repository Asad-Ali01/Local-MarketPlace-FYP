
import ProposalsPage from "./ProposalsPage";

import ProposalCard from "@/components/proposal/getMyProposals/ProposalCard";

import {
  useGetMyProposalsProviderQuery,
} from "@/features/proposal/proposalApi";

const ProviderProposalsPage = () => {
  const query = useGetMyProposalsProviderQuery();

  return (
    <ProposalsPage
      query={query}
      title="My Proposals"
      description="Track and manage the proposals you've submitted."
      emptyTitle="No proposals yet"
      emptyDescription="Start applying for jobs to see your proposals here."
      renderProposal={(proposal) => (
        
        <ProposalCard
        role="provider"
          proposal={proposal}
        />
      )}
    />
  );
};

export default ProviderProposalsPage;
