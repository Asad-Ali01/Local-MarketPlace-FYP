export type ContactStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED";
export const ContactStatus = {
  PENDING:"PENDING",
  IN_PROGRESS:"IN_PROGRESS",
  RESOLVED:"RESOLVED"
} as const
export interface IContact {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ICreateContactRequest {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface IContactPaginationResponse {
  results: IContact[];
  hasMore: boolean;
  nextCursor: string | null;
}

export interface IContactQueryParams {
  limit?: number;
  // cursor?: string;
}

export interface IUpdateContactStatusRequest {
  contactId: string;
  status: ContactStatus;
}

export type ContactSortOption =
  | "newest"
  | "oldest"
  | "name-asc"
  | "name-desc";

export type ContactStatusFilter =
  | "ALL"
  | "PENDING"
  | "IN_PROGRESS"
  | "RESOLVED";