
import { z } from "zod";


export const ContactStatus = {
  PENDING: "PENDING",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
} as const;
// export type ContactStatus =
//   (typeof ContactStatus)[keyof typeof ContactStatus];
export const createContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),

  email: z
    .email("Please provide a valid email address")
    .max(254, "Email cannot exceed 254 characters"),

  subject: z
    .string()
    .trim()
    .min(3, "Subject must contain at least 3 characters")
    .max(150, "Subject cannot exceed 150 characters"),

  message: z
    .string()
    .trim()
    .min(10, "Message must contain at least 10 characters")
    .max(3000, "Message cannot exceed 3000 characters"),
}).strict();

export const updateContactStatusSchema = z.object({
  status: z.enum(ContactStatus),
}).strict();



export type CreateContactInput = z.infer<typeof createContactSchema>;

export type UpdateContactStatusInput = z.infer<
  typeof updateContactStatusSchema
>;
