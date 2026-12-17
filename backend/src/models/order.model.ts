import mongoose, { Document, Types } from "mongoose";
import { IEstimatedDuration, ProposalBudgetType } from "./proposal.model";

export interface IOrder extends Document {
  proposal: Types.ObjectId;
  job: Types.ObjectId;
  gig?: Types.ObjectId | null;

  provider: Types.ObjectId;
  client: Types.ObjectId;
  title: string;
  status:
    | "pending"
    | "in_progress"
    | "delivered"
    | "completed"
    | "cancelled"
    | "revision";

  price: number;
  deadline?: Date;
  deliveryDate?: Date;
  budgetType: ProposalBudgetType;
  estimatedDuration: IEstimatedDuration;
  orderNumber: string;
  createdAt: Date;
  updatedAt: Date;
  revisionReason: string;
}

const orderSchema = new mongoose.Schema<IOrder>(
  {
    proposal: {
      type: Types.ObjectId,
      ref: "Proposal",
      required: true,
      unique: true,
    },

    job: {
      type: Types.ObjectId,
      ref: "Job",
      required: true,
    },

    gig: {
      type: Types.ObjectId,
      ref: "Gig",
      default: null,
    },

    provider: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    budgetType: {
      type: String,
      enum: Object.values(ProposalBudgetType),
      required: true,
    },
    estimatedDuration: {
      value: {
        type: Number,
        required: true,
        min: 1,
      },
      unit: {
        type: String,
        enum: ["days", "weeks", "months"],
        required: true,
      },
    },
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    client: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "in_progress",
        "delivered",
        "completed",
        "cancelled",
        "revision",
      ],
      default: "pending",
    },

    price: {
      type: Number,
      required: true,
      min: 1,
    },
    revisionReason: {
      type: String,
      trim: true,
    },
    deadline: {
      type: Date,
    },

    deliveryDate: {
      type: Date,
    },
  },
  { timestamps: true },
);

export const Order = mongoose.model<IOrder>("Order", orderSchema);
