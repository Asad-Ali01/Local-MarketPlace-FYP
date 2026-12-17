import type { IAvatar, IGig, IProvider } from './gig.types';
import type { IOrderParticipant, IParticipantStats } from './participant.types';

// export interface IOrder {
//   gig: IGig;
//   provider: IProvider;
//   client: string;
//   status: 'pending' | 'in_progress' | 'delivered' | 'completed' | 'cancelled' | 'revision';
//   price: number;
//   deadline?: Date;
//   deliveryDate?: Date;
//   requirements?: string;
//   createdAt: Date;
//   updatedAt: Date;
// }


export type OrderStatus =
  | "pending"
  | "in_progress"
  | "delivered"
  | "completed"
  | "cancelled"
  | "revision";

export interface IUserSummary {
  _id: string;
  name: string;
  avatar?: string;
}
export interface IRequestRevisionRequest {
  reason: string;
}

export interface IRespondToDeadlineExtensionRequest {
  status: "approved" | "rejected";
}
export interface IOrder {
  _id: string;
  orderNumber: string;
  title: string;
  status: OrderStatus;
  price: number;
  budgetType: "fixed" | "hourly";

  estimatedDuration: {
    value: number;
    unit: "days" | "weeks" | "months";
  };

  deadline?: string;
  deliveryDate?: string;
  createdAt: string;
  revisionReason?:string;
  // The backend populates the other participant
  client?: IUserSummary;
  provider?: IUserSummary;
}

export interface IDeadlineExtension {
  _id:string;
  order: string;
  requestedBy: {
    _id:string;
    name:string;
    avatar:IAvatar
  };
  requestedDeadline: string;
  previousDeadline: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
}
// Order details with populated references
export interface IOrderDetails {
  order: IOrder;
  submissions: IWorkSubmission[];
  deadlineExtensions: IDeadlineExtension[];
  participant:IOrderParticipant;
  participantRole:"client" | "provider";
  participantStats:IParticipantStats
}
export interface ICreateDeadlineExtensionRequest {
  requestedDeadline: string;
  reason: string;
}
export interface ICreateDeadlineExtensionArgs {
  orderId: string;
  data: ICreateDeadlineExtensionRequest;
}

export interface ISubmissionAttachment {
  url: string;
  public_id: string;
  type: "image" | "document" | "video";
  name: string;
}

export interface ISubmissionLink {
  _id?: string;
  title: string;
  url: string;
}

export interface IWorkSubmission {
  _id: string;
  order: string;
  provider: {
    _id:string;
    name:string;
    avatar:IAvatar
  };
  message: string;
  attachments: ISubmissionAttachment[];
  links: ISubmissionLink[];
  status: "submitted" | "revision_requested" | "approved";
  revisionFeedback?: string;
  revisionAttachments: ISubmissionAttachment[];
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateWorkSubmissionArgs {
  orderId: string;
  formData: FormData;
}


