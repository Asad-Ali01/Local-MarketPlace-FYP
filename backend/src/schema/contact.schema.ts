
import { z } from "zod";
import { ContactStatus } from "../models/contact.model";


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

export const contactIdSchema = z.object({
  contactId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid contact ID"),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;

export type UpdateContactStatusInput = z.infer<
  typeof updateContactStatusSchema
>;
