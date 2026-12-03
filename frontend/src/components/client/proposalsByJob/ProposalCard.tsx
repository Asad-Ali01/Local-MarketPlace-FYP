import { Avatar, Card, Modal, Space, Tag, Tooltip } from 'antd';
import { CalendarDays, Clock3, Eye, MapPin, Star, UserRound, Wallet, X, Check } from 'lucide-react';

import { Button } from '@/components/ui/button';

import {
  formatDate,
  formatStatus,
  getCoverLetterPreview,
  getInitials,
  getStatusColor,
} from '@/utils/proposal.utils';
import type { IGetAllProposalsByJobId, IGetProposalByJobId } from '@/types/proposal.types';
import RichTextDisplay from '@/components/shared/RickTextDisplay';
import { useState } from 'react';
import type { IGig } from '@/types/gig.types';
import GigDetailByGigIdForProposalPage from '@/components/proposal/getMyProposals/GigDetailByGigIdForProposalPage';
import ProviderProfileModal from '@/components/proposal/getMyProposals/providerProfile/ProviderProfileModal';

interface ProposalCardProps {
  proposal: IGetProposalByJobId;
  onViewDetails: (proposal: IGetProposalByJobId) => void;

  onUpdateStatus?: (proposalId: string, status: 'ACCEPTED' | 'REJECTED') => void;
}
type ProposalAction = 'ACCEPTED' | 'REJECTED';
const ClientProposalCard = ({
  proposal,
  onViewDetails,
  onUpdateStatus,
}: ProposalCardProps) => {
  const provider = proposal.provider;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<ProposalAction | null>(null);
  // const [associatedGig, setAssociatedGig] = useState<IGig | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleActionClick = (action: ProposalAction) => {
    setSelectedAction(action);
    setIsModalOpen(true);
  };
  // console.log('ASssociated gig: ', associatedGig);
  return (
    <Card
      className="rounded-2xl border border-gray-200 transition-all hover:border-gray-300 hover:shadow-md"
      styles={{ body: { padding: 22 } }}
    >
      <div className="flex flex-col gap-5">
        {/* Provider information */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar
              size={54}
              src={provider?.avatar?.url}
              className="shrink-0 bg-blue-100 font-semibold text-blue-700"
            >
              {getInitials(provider.name || 'Provider')}
            </Avatar>

            <div className="min-w-0">
              <h3 className="break-words text-base font-semibold text-gray-900">{provider.name}</h3>

              <p className="mt-1 text-sm text-gray-500">Provider</p>
            </div>
          </div>

          <Tag color={getStatusColor(proposal.status)}>{formatStatus(proposal.status)}</Tag>
        </div>

        {/* Proposal details */}

        <div className="grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 text-xs text-gray-500">
              <Wallet size={15} />
              Proposed Budget
            </p>

            <p className="mt-2 font-semibold text-gray-900">
              PKR {proposal.proposedBudget.toLocaleString('en-PK')}
            </p>

            <p className="mt-1 text-xs capitalize text-gray-500">{proposal.budgetType}</p>
          </div>

      <div>
  <p className="flex items-center gap-2 text-xs text-gray-500">
    <Clock3 size={15} />
    Estimated Duration
  </p>

  <p className="mt-2 font-semibold text-gray-900">
    {proposal.estimatedDuration.value}{" "}
    {proposal.estimatedDuration.unit}
  </p>
</div>
          <div>
            <p className="flex items-center gap-2 text-xs text-gray-500">
              <CalendarDays size={15} />
              Submitted
            </p>

            <p className="mt-2 font-semibold text-gray-900">{formatDate(proposal.createdAt)}</p>
          </div>
        </div>

        {/* Cover letter preview */}

        <div>
          <p className="mb-2 text-sm font-semibold text-gray-800">Cover Letter</p>

          <p className="line-clamp-3 break-words text-sm leading-6 text-gray-600">
            <RichTextDisplay content={proposal.coverLetter} />
          </p>
        </div>

        {/* Actions */}

        <div className="flex flex-col gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="outline"
            className="gap-2"
            onClick={() => onViewDetails(proposal)}
          >
            <Eye size={16} />
            View Full Proposal
          </Button>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="gap-2"
              onClick={() => setProfileOpen(true)}
            >
              <UserRound size={16} />
              View Profile
            </Button>
            {proposal.gig && <GigDetailByGigIdForProposalPage gig={proposal.gig} />}
            {proposal.status === 'PENDING' && (
              <>
                <Tooltip title="Reject this proposal">
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2 border-red-200 text-red-600 hover:bg-red-50"
                    onClick={() => handleActionClick('REJECTED')}
                  >
                    <X size={16} />
                    Reject
                  </Button>
                </Tooltip>

                <Button
                  type="button"
                  className="gap-2 bg-green-600 text-white hover:bg-green-700"
                  onClick={() => handleActionClick('ACCEPTED')}
                >
                  <Check size={16} />
                  Accept
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
      <ProviderProfileModal
        providerId={provider._id}
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
      <Modal
        open={isModalOpen}
        centered
        title={selectedAction === 'ACCEPTED' ? 'Accept Proposal?' : 'Reject Proposal?'}
        onCancel={() => setIsModalOpen(false)}
        footer={[
          <div className="space-x-0">
            <Button key="cancel" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            ,
            <Button
              key="confirm"
              className={
                selectedAction === 'ACCEPTED'
                  ? 'bg-green-600 text-white hover:bg-green-700'
                  : 'bg-red-600 text-white hover:bg-red-700'
              }
              onClick={async () => {
                if (!proposal._id || !selectedAction) return;

                await onUpdateStatus?.(proposal._id, selectedAction);

                setIsModalOpen(false);
              }}
            >
              Confirm
            </Button>
            ,
          </div>,
        ]}
      >
        <p>
          {selectedAction === 'ACCEPTED'
            ? 'Are you sure you want to accept this proposal? Other pending proposals for this job will be rejected.'
            : 'Are you sure you want to reject this proposal? This action cannot be undone.'}
        </p>
      </Modal>
    </Card>
  );
};

export default ClientProposalCard;
