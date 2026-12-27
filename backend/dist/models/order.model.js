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
exports.Order = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const proposal_model_1 = require("./proposal.model");
const orderSchema = new mongoose_1.default.Schema({
    proposal: {
        type: mongoose_1.Types.ObjectId,
        ref: "Proposal",
        required: true,
        unique: true,
    },
    job: {
        type: mongoose_1.Types.ObjectId,
        ref: "Job",
        required: true,
    },
    gig: {
        type: mongoose_1.Types.ObjectId,
        ref: "Gig",
        default: null,
    },
    provider: {
        type: mongoose_1.Types.ObjectId,
        ref: "User",
        required: true,
    },
    budgetType: {
        type: String,
        enum: Object.values(proposal_model_1.ProposalBudgetType),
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
        type: mongoose_1.Types.ObjectId,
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
}, { timestamps: true });
exports.Order = mongoose_1.default.model("Order", orderSchema);
