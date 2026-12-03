import mongoose, { Document, Types } from "mongoose";

export interface IOrder extends Document {
  proposal: Types.ObjectId;
  job: Types.ObjectId;
  gig?: Types.ObjectId | null;

  provider: Types.ObjectId;
  client: Types.ObjectId;
  title:string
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

  orderNumber: string;
  createdAt: Date;
  updatedAt: Date;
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
    title:{
      type:String,
      required:true,
      trim:true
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
