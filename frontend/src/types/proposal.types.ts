import type { IAvatar, IGig, IProvider } from './gig.types';
import type { IJob } from './job.types';
import type { IProviderProfileStats } from './profile.types';

export interface ICreateProposalRequest {
  gigId:string | null;
  coverLetter: string;
  proposedBudget: number;
  estimatedDuration: IEstimatedDuration;
}
export interface IEstimatedDuration{
  value:number;
  unit:"days" | "weeks" | "months"
}
export interface IProposal {
  _id: string;
  job: string;
  provider: string;
  coverLetter: string;
  proposedBudget: number;
  budgetType: 'fixed' | 'hourly';
  estimatedDuration: IEstimatedDuration;
  status: ProposalStatus;
  createdAt: string;
  updatedAt: string;
  gig:string | null;
}
export const JobStatus = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];
export interface IPopulatedJob {
  _id: string;
  title: string;
  status: JobStatus;
  budgetType: 'fixed' | 'hourly';
  budgetMin: number;
  budgetMax: number;
}

export interface IGetAllMyProposal extends Omit<IProposal, 'job'> {
  job: IPopulatedJob;
}

export interface IGetSingleProposal extends Omit<IProposal, 'job'> {
  job: IJob;
}

// Full job information returned by the backend
export interface IFullPopulatedJob {
  _id: string;
  title: string;
  description: string;
  status: JobStatus;
  budgetType: 'fixed' | 'hourly';
  budgetMin: number;
  budgetMax: number;
}

export interface IGetAllProposalsByJobId {
  data: 
    {
      _id: string;
      job: string;
      provider: IProvider;
      coverLetter: string;
      budgetType: 'fixed' | 'hourly';
      proposedBudget: number;
      gig: null  | IGig
      estimatedDuration: IEstimatedDuration;
      status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
      createdAt: string;
      updatedAt: string;
    }[];
}
export type IGetProposalByJobId = IGetAllProposalsByJobId['data'][number]
export type ProposalStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export type ProposalSort = 'NEWEST' | 'OLDEST' | 'LOWEST_BUDGET' | 'HIGHEST_BUDGET';

export type ProposalFilter = 'ALL' | ProposalStatus;




export interface IProviderProfile {
  _id: string;
  name: string;
  avatar: IAvatar;
  createdAt: string;
  email:string;
  gigs: IGig[];
  stats: IProviderProfileStats;
}
export interface IJobInfo {
  _id: string;
  title: string;
  category?: string;
  status: string;
  budgetType: string;
  budgetMin: number;
  budgetMax: number;
}

export interface IJobProposal {
  _id: string;
  provider: IProvider;
  coverLetter: string;
  budgetType: string;
  proposedBudget: number;
  estimatedDuration: string;
  status: ProposalStatus;
  createdAt: string;
}

export interface ClientJobProposalsPageProps {
  job?: IJobInfo;
  proposals?: IJobProposal[];
  isLoading?: boolean;
  onUpdateStatus?: (proposalId: string, status: 'ACCEPTED' | 'REJECTED') => void;
  onViewProfile?: (providerId: string) => void;
}

export interface ProposalStatsData {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
}

export type ProposalSortOption =
  | "NEWEST"
  | "OLDEST"
  | "LOWEST_BUDGET"
  | "HIGHEST_BUDGET";
  export type ProposalStatusFilter = "ALL" | ProposalStatus;