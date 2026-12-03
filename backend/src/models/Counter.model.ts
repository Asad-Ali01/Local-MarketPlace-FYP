import mongoose, { Document } from "mongoose";

export interface ICounter extends Document {
  name: string;
  sequence: number;
}

const counterSchema = new mongoose.Schema<ICounter>({
  name: {
    type: String,
    required: true,
    unique: true,
  },

  sequence: {
    type: Number,
    default: 0,
  },
});

export const Counter = mongoose.model<ICounter>(
  "Counter",
  counterSchema,
);