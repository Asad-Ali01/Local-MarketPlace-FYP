import DOMPurify from 'dompurify';
import { Avatar, Modal, Tag, Typography, Space, Descriptions, Popconfirm, message } from 'antd';
import { Check, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import ProviderInfo from './ProviderInfo';
import type { IGetProposalByJobId } from '@/types/proposal.types';
import { formatStatus, getStatusColor } from '@/utils/proposal.utils';
import { useUpdateProposalStatusMutation } from '@/features/proposal/proposalApi';

const { Title, Text } = Typography;

interface ProposalDetailsModalProps {
  proposal: IGetProposalByJobId | null;
  onClose: () => void;
  onUpdateStatus?: (proposalId: string, status: 'ACCEPTED' | 'REJECTED') => void;
}

const ClientProposalDetailsModal = ({
  proposal,
  onClose,
  onUpdateStatus,
}: ProposalDetailsModalProps) => {
  if (!proposal) return null;

  const sanitizedCoverLetter = DOMPurify.sanitize(proposal.coverLetter);

  return (
    <Modal
      title="Proposal Details"
      open={!!proposal}
      onCancel={onClose}
      footer={null}
      width={700}
      centered
      destroyOnHidden
    >
      <Space orientation="vertical" size={20} className="w-full py-3">
        <div className="flex items-start justify-between gap-3">
          <ProviderInfo provider={proposal.provider} avatarSize={48} />

          <Tag color={getStatusColor(proposal.status)}>{formatStatus(proposal.status)}</Tag>
        </div>

        <Descriptions
          bordered
          column={{ xs: 1, sm: 2 }}
          size="middle"
          items={[
            {
              key: 'budget',
              label: 'Proposed Budget',
              children: <Text strong>PKR {proposal.proposedBudget.toLocaleString('en-PK')}</Text>,
            },
            {
              key: 'duration',
              label: 'Estimated Duration',
              children: (
                <Text strong>
                  {proposal.estimatedDuration.value} {proposal.estimatedDuration.unit}
                </Text>
              ),
            },
            {
              key: 'budgetType',
              label: 'Budget Type',
              children: proposal.budgetType,
            },
            {
              key: 'submitted',
              label: 'Submitted',
              children: new Date(proposal.createdAt).toLocaleDateString('en-PK'),
            },
          ]}
        />

        <div>
          <Title level={5}>Cover Letter</Title>

          <div
            className="prose prose-sm max-w-none rounded-xl border border-gray-200 p-4"
            dangerouslySetInnerHTML={{
              __html: sanitizedCoverLetter,
            }}
          />
        </div>

        {proposal.status === 'PENDING' && (
          <div className="flex justify-end gap-2 border-t pt-4">
            <Popconfirm
              title="Reject this proposal?"
              onConfirm={() => onUpdateStatus?.(proposal._id, 'REJECTED')}
              okText="Reject"
              cancelText="Cancel"
            >
              <Button variant="destructive">
                <X size={16} />
                Reject Proposal
              </Button>
            </Popconfirm>

            <Popconfirm
              title="Accept this proposal?"
              onConfirm={() => onUpdateStatus?.(proposal._id, 'ACCEPTED')}
              okText="Accept"
              cancelText="Cancel"
            >
              <Button>
                <Check size={16} />
                Accept Proposal
              </Button>
            </Popconfirm>
          </div>
        )}
      </Space>
    </Modal>
  );
};

export default ClientProposalDetailsModal;
