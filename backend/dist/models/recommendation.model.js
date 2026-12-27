"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const recommendationBreakdownSchema = new mongoose_1.Schema({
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
}, { _id: false });
const recommendedGigSchema = new mongoose_1.Schema({
    gig: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, { _id: false });
const recommendedJobSchema = new mongoose_1.Schema({
    job: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, { _id: false });
const recommendationSchema = new mongoose_1.Schema({
    client: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
    },
    provider: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
    },
    job: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Job",
    },
    gig: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
});
// One recommendation document per client + job combination
recommendationSchema.index({ client: 1, job: 1 }, {
    unique: true,
    partialFilterExpression: {
        job: { $type: "objectId" },
    },
});
// One recommendation document per provider + gig combination
recommendationSchema.index({ provider: 1, gig: 1 }, {
    unique: true,
    partialFilterExpression: {
        gig: { $type: "objectId" },
    },
});
// Automatically delete expired recommendations
recommendationSchema.index({ expiresAt: 1 }, {
    expireAfterSeconds: 0,
});
// Validate recommendation ownership and type
recommendationSchema.pre("validate", function () {
    const hasClient = this.client != null;
    const hasProvider = this.provider != null;
    if (hasClient === hasProvider) {
        this.invalidate("client", "Exactly one of client or provider must be provided.");
        return;
    }
    if (hasClient) {
        if (!this.job) {
            this.invalidate("job", "Job is required for client recommendations.");
        }
        if (this.recommendedGigs === undefined) {
            this.invalidate("recommendedGigs", "Client recommendations must contain recommendedGigs.");
        }
        if (this.recommendedJobs !== undefined) {
            this.invalidate("recommendedJobs", "Client recommendations cannot contain recommendedJobs.");
        }
    }
    if (hasProvider) {
        if (this.job) {
            this.invalidate("job", "Provider recommendations cannot have a job reference.");
        }
        if (this.recommendedJobs === undefined) {
            this.invalidate("recommendedJobs", "Provider recommendations must contain recommendedJobs.");
        }
        if (this.recommendedGigs !== undefined) {
            this.invalidate("recommendedGigs", "Provider recommendations cannot contain recommendedGigs.");
        }
    }
});
const Recommendation = mongoose_1.default.model("Recommendation", recommendationSchema);
exports.default = Recommendation;
