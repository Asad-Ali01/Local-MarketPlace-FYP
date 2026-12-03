
import mongoose, { Types, Document } from "mongoose";

interface ISubmissionAttachment {
  url: string;
  public_id: string;
  type: "image" | "document" | "video" | "archive";
  name: string;
}

interface ISubmissionLink {
  title: string;
  url: string;
}

interface IWorkSubmission extends Document {
  order: Types.ObjectId;
  provider: Types.ObjectId;

  message: string;
  attachments: ISubmissionAttachment[];
  links: ISubmissionLink[];

  status: "submitted" | "revision_requested" | "approved";

  revisionFeedback?: string;
  revisionAttachments: ISubmissionAttachment[];

  reviewedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const attachmentSchema = new mongoose.Schema<ISubmissionAttachment>(
  {
    url: { type: String, required: true },
    public_id: { type: String, required: true },
    type: {
      type: String,
      enum: ["image", "document", "video", "archive"],
      required: true,
    },
    name: { type: String, required: true },
  },
  { _id: true }
);

const linkSchema = new mongoose.Schema<ISubmissionLink>(
  {
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const workSubmissionSchema = new mongoose.Schema<IWorkSubmission>(
  {
    order: {
      type: Types.ObjectId,
      ref: "Order",
      required: true,
    },
    provider: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
    },
    links: {
      type: [linkSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["submitted", "revision_requested", "approved"],
      default: "submitted",
    },
    revisionFeedback: {
      type: String,
      trim: true,
    },
    revisionAttachments: {
      type: [attachmentSchema],
      default: [],
    },
    reviewedAt: Date,
  },
  { timestamps: true }
);

export const WorkSubmission = mongoose.model<IWorkSubmission>(
  "WorkSubmission",
  workSubmissionSchema
);
