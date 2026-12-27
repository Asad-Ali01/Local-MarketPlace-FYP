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
exports.Gig = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const gigAvatarSchema = new mongoose_1.default.Schema({
    url: {
        type: String,
    },
    public_id: {
        type: String,
    },
});
const imagesSchema = new mongoose_1.default.Schema({
    url: {
        type: String,
    },
    public_id: {
        type: String,
    },
    slot: {
        type: Number,
    },
});
const gigSchema = new mongoose_1.default.Schema({
    avatar: gigAvatarSchema,
    provider: {
        type: mongoose_1.Types.ObjectId,
        required: true,
        ref: "User",
    },
    title: {
        type: String,
        required: true,
        min: 4,
        max: 80,
    },
    description: {
        type: String,
        required: true,
        min: 50,
        max: 1000,
    },
    images: [imagesSchema],
    location: {
        type: {
            type: String,
            enum: ["Point"],
            required: true,
        },
        coordinates: {
            type: [Number],
            required: true,
        },
        city: {
            type: String,
            required: true,
        },
        locationName: {
            type: String,
            required: true,
        },
    },
    status: {
        type: String,
        enum: ["draft", "published"],
        default: "draft",
    },
    rating: {
        type: Number,
        default: 0,
    },
    totalOrders: {
        type: Number,
        default: 0,
    },
    totalReviews: {
        type: Number,
        default: 0,
    },
    category: {
        type: mongoose_1.Types.ObjectId,
        ref: "Category",
        required: true,
    },
    subCategory: {
        type: mongoose_1.Types.ObjectId,
        ref: "SubCategory",
        required: true,
    },
    startingPrice: {
        type: Number,
        default: null,
    },
    tags: [
        {
            type: String,
            trim: true,
            lowercase: true,
        },
    ],
    embeddings: {
        type: [Number],
        default: [],
        select: false
    },
}, { timestamps: true });
// For fast sorting
gigSchema.index({
    createdAt: -1,
});
// Used for scanning gigs fast
gigSchema.index({
    provider: 1,
});
gigSchema.index({
    category: 1,
});
gigSchema.index({
    subCategory: 1,
});
gigSchema.index({
    location: "2dsphere",
});
gigSchema.index({
    createdAt: -1,
    _id: -1,
});
exports.Gig = mongoose_1.default.model("Gig", gigSchema);
