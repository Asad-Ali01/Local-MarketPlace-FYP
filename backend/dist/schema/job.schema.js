"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateJobSchema = exports.createJobSchema = void 0;
const zod_1 = require("zod");
const jobFields = {
    title: zod_1.z.string().trim().min(10).max(150),
    description: zod_1.z.string().trim().min(30).max(10000),
    category: zod_1.z.string().trim().min(1),
    skills: zod_1.z
        .array(zod_1.z
        .string()
        .trim()
        .min(1, "Skill cannot be empty")
        .regex(/.*[a-zA-Z].*/, "Skill must contain at least one letter"))
        .min(1, "Add at least one skill"),
    budgetType: zod_1.z.enum(['fixed', 'range']),
    budgetMin: zod_1.z.coerce.number().positive(),
    budgetMax: zod_1.z.coerce.number().positive(),
    deadline: zod_1.z.coerce.date().refine((date) => date > new Date(), 'Deadline must be in the future'),
};
exports.createJobSchema = zod_1.z
    .object(jobFields)
    .strict()
    .refine((data) => data.budgetMin < data.budgetMax, {
    message: 'Maximum budget must be greater the minimum budget',
    path: ['budgetMax'],
})
    .refine((data) => data.budgetType !== 'fixed' ||
    data.budgetMin === data.budgetMax, {
    message: 'Fixed budgets require equal minimum and maximum values',
    path: ['budgetMax'],
});
exports.updateJobSchema = zod_1.z
    .object({
    title: jobFields.title.optional(),
    description: jobFields.description.optional(),
    category: jobFields.category.optional(),
    skills: jobFields.skills.optional(),
    budgetType: jobFields.budgetType.optional(),
    budgetMin: jobFields.budgetMin.optional(),
    budgetMax: jobFields.budgetMax.optional(),
    deadline: jobFields.deadline.optional(),
})
    .strict()
    // Range budget validation
    .refine((data) => data.budgetType !== 'range' ||
    data.budgetMin === undefined ||
    data.budgetMax === undefined ||
    data.budgetMin < data.budgetMax, {
    message: 'Maximum budget must be greater than the minimum budget',
    path: ['budgetMax'],
})
    // Fixed budget validation
    .refine((data) => data.budgetType !== 'fixed' ||
    data.budgetMin === undefined ||
    data.budgetMax === undefined ||
    data.budgetMin === data.budgetMax, {
    message: 'Fixed budgets require equal minimum and maximum values',
    path: ['budgetMax'],
})
    // Require budgetType when both budget values are provided
    .refine((data) => data.budgetMin === undefined ||
    data.budgetMax === undefined ||
    data.budgetType !== undefined, {
    message: 'Budget type is required when updating both budget values',
    path: ['budgetType'],
})
    .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
});
