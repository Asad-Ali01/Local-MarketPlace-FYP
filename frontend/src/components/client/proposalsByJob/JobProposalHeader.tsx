import { BriefcaseBusiness, Wallet, Users } from 'lucide-react';
import { Tag, Typography } from 'antd';
import type { IJobInfo } from '@/types/proposal.types';
import type { IJob } from '@/types/job.types';
import Paragraph from 'antd/es/skeleton/Paragraph';
import RichTextDisplay from '@/components/shared/RickTextDisplay';

interface JobProposalHeaderProps {
  job?: IJob;
  totalProposals: number;
}

const JobProposalHeader = ({ job, totalProposals }: JobProposalHeaderProps) => {
  
const { Paragraph } = Typography;
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary">
            <BriefcaseBusiness size={17} />
            Job Applications
          </div>

          <h1 className="break-words text-xl font-bold text-gray-900 md:text-2xl">
            {job?.title || 'Job Proposals'}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review applications and find the right provider for your project.
          </p>

          {job?.category && <Tag className="mt-3">{job.category.name}</Tag>}
        </div>

        {job?.status && (
          <Tag color={job.status.toLowerCase() === 'open' ? 'success' : 'default'}>
            {job.status.replace(/[_-]/g, ' ')}
          </Tag>
        )}
      </div>
          <Paragraph
            type="secondary"
            ellipsis={{ rows: 3, expandable: true, symbol: 'Read more' }}
            className="!mt-2 !mb-0"
          >
       
            <RichTextDisplay content={job?.description }/> 
          </Paragraph>
      {job && (
        <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 border-t border-gray-100 pt-5 text-sm text-gray-600">
          {typeof job.budgetMin === 'number' && (
            <span className="flex items-center gap-2">
              <Wallet size={16} />
              PKR {job.budgetMin.toLocaleString('en-PK')}
              {job.budgetType?.toLowerCase() !== 'fixed' &&
                typeof job.budgetMax === 'number' &&
                ` - PKR ${job.budgetMax.toLocaleString('en-PK')}`}
            </span>
          )}

          {job.budgetType && (
            <span className="flex items-center gap-2">
              <BriefcaseBusiness size={16} />
              {job.budgetType}
            </span>
          )}
        
          <span className="flex items-center gap-2">
            <Users size={16} />
            {totalProposals} Proposals Received
          </span>
        </div>
      )}
    </div>
  );
};

export default JobProposalHeader;
