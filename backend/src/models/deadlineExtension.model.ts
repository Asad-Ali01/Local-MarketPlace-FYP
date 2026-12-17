
import mongoose, { Types, Document } from "mongoose";

interface IDeadlineExtension extends Document {
  order: Types.ObjectId;
  requestedBy: Types.ObjectId;
  requestedDeadline: Date;
  previousDeadline: Date;
  reason: string;
  status: "pending" | "approved" | "rejected";
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const deadlineExtensionSchema =
  new mongoose.Schema<IDeadlineExtension>(
    {
      order: {
        type: Types.ObjectId,
        ref: "Order",
        required: true,
      },
      requestedBy: {
        type: Types.ObjectId,
        ref: "User",
        required: true,
      },
      previousDeadline: {
        type: Date,
        required: true,
      },
      requestedDeadline: {
        type: Date,
        required: true,
      },
      reason: {
        type: String,
        required: true,
        trim: true,
      },
      status: {
        type: String,
        enum: ["pending", "approved", "rejected"],
        default: "pending",
      },
      respondedAt: Date,
    },
    { timestamps: true }
  );
deadlineExtensionSchema.index(
  { order: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  }
);
export const 
 DeadlineExtension = mongoose.model<IDeadlineExtension>(
  "DeadlineExtension",
  deadlineExtensionSchema
);
