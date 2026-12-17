
import { Types, Document } from "mongoose";

export type CreateJobInput = Pick<
  IJob,
  | "title"
  | "description"
  | "category"
  | "skills"
  | "budgetType"
  | "budgetMin"
  | "budgetMax"
  | "deadline"
>;

export type JobBudgetType = "fixed" | "range";

export interface JobPaginationOptions {
  limit?: number;
  cursor?: string;
}

export type JobStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type UpdateJobInput = Partial<CreateJobInput>;

export interface IJob extends Document {
  client: Types.ObjectId;
  title: string;
  description: string;
  category: Types.ObjectId | string;
  skills: string[];

  // Gemini-generated vector embedding.
  embeddings: number[];

  budgetType: JobBudgetType;
  budgetMin: number;
  budgetMax: number;
  deadline: Date;
  status: JobStatus;
  applicationsCount: number;
  createdAt: Date;
  updatedAt: Date;
}
