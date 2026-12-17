
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { z } from "zod";

dayjs.extend(customParseFormat);

export const createDeadlineExtensionSchema = (
  currentDeadline: string | Date,
) =>
  z.object({
    requestedDeadline: z
      .string()
      .min(1, "Please select a new deadline")
      .refine(
        (value) => dayjs(value, "YYYY-MM-DD", true).isValid(),
        "Please select a valid date",
      )
      .refine(
        (value) =>
          dayjs(value).isAfter(dayjs(currentDeadline), "day"),
        "The new deadline must be later than the current deadline",
      ),

    reason: z
      .string()
      .trim()
      .min(10, "Reason must contain at least 10 characters")
      .max(500, "Reason cannot exceed 500 characters"),
  });

export type DeadlineExtensionFormValues = z.infer<
  ReturnType<typeof createDeadlineExtensionSchema>
>;
