import mongoose, { Schema, Types } from "mongoose";

export interface IReview extends mongoose.Document {
  order: Types.ObjectId;
  client: Types.ObjectId;
  provider: Types.ObjectId;
  rating: number;
  comment?: string;
  gig?: Types.ObjectId;
}

const reviewSchema = new Schema<IReview>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    client: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    gig: {
      type: Schema.Types.ObjectId,
      ref: "Gig",
    },
    provider: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true },
);
// One review per order
reviewSchema.index({ order: 1 }, { unique: true });
reviewSchema.index({ provider: 1, createdAt: -1 });
const Review = mongoose.model<IReview>("Review", reviewSchema);

export default Review;
