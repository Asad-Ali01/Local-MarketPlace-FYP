"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactIdSchema = exports.updateContactStatusSchema = exports.createContactSchema = void 0;
const zod_1 = require("zod");
const contact_model_1 = require("../models/contact.model");
exports.createContactSchema = zod_1.z.object({
    name: zod_1.z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(100, "Name cannot exceed 100 characters"),
    email: zod_1.z
        .email("Please provide a valid email address")
        .max(254, "Email cannot exceed 254 characters"),
    subject: zod_1.z
        .string()
        .trim()
        .min(3, "Subject must contain at least 3 characters")
        .max(150, "Subject cannot exceed 150 characters"),
    message: zod_1.z
        .string()
        .trim()
        .min(10, "Message must contain at least 10 characters")
        .max(3000, "Message cannot exceed 3000 characters"),
}).strict();
exports.updateContactStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(contact_model_1.ContactStatus),
}).strict();
exports.contactIdSchema = zod_1.z.object({
    contactId: zod_1.z
        .string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid contact ID"),
});
