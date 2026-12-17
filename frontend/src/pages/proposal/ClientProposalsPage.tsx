import ProposalCard from '@/components/proposal/getMyProposals/ProposalCard';
import ProposalsPage from './ProposalsPage';
import { useGetMyProposalsClientQuery } from '@/features/proposal/proposalApi';

const ClientAllProposalsPage = () => {
  const query = useGetMyProposalsClientQuery();

  return (
    <ProposalsPage
      query={query}
      title="Received Proposals"
      description="Review and manage proposals submitted to your jobs."
      emptyTitle="No proposals received"
      emptyDescription="Proposals submitted to your jobs will appear here."
      renderProposal={(proposal) => <ProposalCard role="client" proposal={proposal} />}
    />
  );
};

export default ClientAllProposalsPage;
