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
exports.ProposalBudgetType = exports.ProposalStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var ProposalStatus;
(function (ProposalStatus) {
    ProposalStatus["PENDING"] = "PENDING";
    ProposalStatus["ACCEPTED"] = "ACCEPTED";
    ProposalStatus["REJECTED"] = "REJECTED";
    ProposalStatus["WITHDRAWN"] = "WITHDRAWN";
})(ProposalStatus || (exports.ProposalStatus = ProposalStatus = {}));
var ProposalBudgetType;
(function (ProposalBudgetType) {
    ProposalBudgetType["FIXED"] = "fixed";
    ProposalBudgetType["HOURLY"] = "hourly";
})(ProposalBudgetType || (exports.ProposalBudgetType = ProposalBudgetType = {}));
const proposalSchema = new mongoose_1.Schema({
    job: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Job",
        required: true,
    },
    provider: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    coverLetter: {
        type: String,
        required: true,
        trim: true,
        minlength: 30,
        maxlength: 3000,
    },
    proposedBudget: {
        type: Number,
        required: true,
        min: 1,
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
    budgetType: {
        type: String,
        enum: Object.values(ProposalBudgetType),
        required: true,
    },
    gig: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "Gig",
        default: null,
    },
    status: {
        type: String,
        enum: Object.values(ProposalStatus),
        default: ProposalStatus.PENDING,
    },
}, {
    timestamps: true,
});
// A provider can submit only one proposal per job.
proposalSchema.index({ job: 1, provider: 1 }, { unique: true });
proposalSchema.index({ createdAt: -1 });
const Proposal = mongoose_1.default.model("Proposal", proposalSchema);
exports.default = Proposal;
