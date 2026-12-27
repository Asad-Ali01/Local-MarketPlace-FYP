"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProposalSchema = void 0;
const zod_1 = require("zod");
exports.createProposalSchema = zod_1.z.object({
    coverLetter: zod_1.z
        .string()
        .trim()
        .min(30, "Cover letter must be at least 30 characters")
        .max(3000, "Cover letter cannot exceed 3000 characters"),
    budgetType: zod_1.z.enum(["fixed", "hourly"], {
        error: "Budget type must be fixed or hourly",
    }),
    proposedBudget: zod_1.z
        .number({
        error: "Proposed budget is required",
    })
        .positive("Proposed budget must be greater than 0"),
    estimatedDuration: zod_1.z.object({
        value: zod_1.z
            .number({
            error: "Duration value is required",
        })
            .int("Duration must be a whole number")
            .min(1, "Duration must be at least 1")
            .max(100, "Duration cannot exceed 100"),
        unit: zod_1.z.enum(["days", "weeks", "months"], {
            error: "Duration unit must be days, weeks, or months",
        }),
    }),
    gigId: zod_1.z.string().nullable().optional(),
});
