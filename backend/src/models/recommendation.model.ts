import mongoose, { Schema, Types } from "mongoose";

export interface IRecommendationItem {
  score: number;

  breakdown: {
    semantic: number;
    skills: number;
    budget: number;
  };
}

export interface IRecommendedGig extends IRecommendationItem {
  gig: Types.ObjectId;
}

export interface IRecommendedJob extends IRecommendationItem {
  job: Types.ObjectId;
}

export interface IRecommendation {
  client?: Types.ObjectId;
  provider?: Types.ObjectId;

  job?: Types.ObjectId;
  gig?: Types.ObjectId;

  recommendedGigs?: IRecommendedGig[];
  recommendedJobs?: IRecommendedJob[];

  generatedAt: Date;
  expiresAt: Date;
}
const recommendationBreakdownSchema = new Schema(
  {
    semantic: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    skills: {
      type: Number,
  
      min: 0,
      max: 100,
    },

    budget: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
  },
  { _id: false },
);

const recommendedGigSchema = new Schema<IRecommendedGig>(
  {
    gig: {
      type: Schema.Types.ObjectId,
      ref: "Gig",
      required: true,
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    breakdown: {
      type: recommendationBreakdownSchema,
      required: true,
    },
  },
  { _id: false },
);

const recommendedJobSchema = new Schema<IRecommendedJob>(
  {
    job: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    breakdown: {
      type: recommendationBreakdownSchema,
      required: true,
    },
  },
  { _id: false },
);

const recommendationSchema = new Schema<IRecommendation>(
  {
    client: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    provider: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    job: {
      type: Schema.Types.ObjectId,
      ref: "Job",
    },
    gig: {
      type: Schema.Types.ObjectId,
      ref: "Gig",
    },
    recommendedGigs: {
      type: [recommendedGigSchema],
      default: undefined,
    },

    recommendedJobs: {
      type: [recommendedJobSchema],
      default: undefined,
    },

    generatedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);
// One recommendation document per client + job combination
recommendationSchema.index(
  { client: 1, job: 1 },
  {
    unique: true,
    partialFilterExpression: {
      job: { $type: "objectId" },
    },
  },
);

// One recommendation document per provider + gig combination
recommendationSchema.index(
  { provider: 1, gig: 1 },
  {
    unique: true,
    partialFilterExpression: {
      gig: { $type: "objectId" },
    },
  },
);
// Automatically delete expired recommendations
recommendationSchema.index(
  { expiresAt: 1 },
  {
    expireAfterSeconds: 0,
  },
);

// Validate recommendation ownership and type
recommendationSchema.pre("validate", function () {
  const hasClient = this.client != null;
  const hasProvider = this.provider != null;

  if (hasClient === hasProvider) {
    this.invalidate(
      "client",
      "Exactly one of client or provider must be provided.",
    );
    return;
  }

  if (hasClient) {
    if (!this.job) {
      this.invalidate("job", "Job is required for client recommendations.");
    }

    if (this.recommendedGigs === undefined) {
      this.invalidate(
        "recommendedGigs",
        "Client recommendations must contain recommendedGigs.",
      );
    }

    if (this.recommendedJobs !== undefined) {
      this.invalidate(
        "recommendedJobs",
        "Client recommendations cannot contain recommendedJobs.",
      );
    }
  }

  if (hasProvider) {
    if (this.job) {
      this.invalidate(
        "job",
        "Provider recommendations cannot have a job reference.",
      );
    }

    if (this.recommendedJobs === undefined) {
      this.invalidate(
        "recommendedJobs",
        "Provider recommendations must contain recommendedJobs.",
      );
    }

    if (this.recommendedGigs !== undefined) {
      this.invalidate(
        "recommendedGigs",
        "Provider recommendations cannot contain recommendedGigs.",
      );
    }
  }
});

const Recommendation = mongoose.model<IRecommendation>(
  "Recommendation",
  recommendationSchema,
);

export default Recommendation;
