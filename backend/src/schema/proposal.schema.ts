
import { z } from "zod";

export const createProposalSchema = z.object({
  coverLetter: z
    .string()
    .trim()
    .min(30, "Cover letter must be at least 30 characters")
    .max(3000, "Cover letter cannot exceed 3000 characters"),

  budgetType: z.enum(["fixed", "hourly"], {
    error: "Budget type must be fixed or hourly",
  }),

  proposedBudget: z
    .number({
      error: "Proposed budget is required",
    })
    .positive("Proposed budget must be greater than 0"),

  estimatedDuration: z.object({
    value: z
      .number({
        error: "Duration value is required",
      })
      .int("Duration must be a whole number")
      .min(1, "Duration must be at least 1")
      .max(100, "Duration cannot exceed 100"),

    unit: z.enum(["days", "weeks", "months"], {
      error: "Duration unit must be days, weeks, or months",
    }),
  }),

  gigId: z.string().nullable().optional(),
});

export type CreateProposalInput = z.infer<
  typeof createProposalSchema
>;
