"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const errorHandler = (err, req, res, next) => {
    console.error("Full Error:", err);
    console.error(err.stack);
    // Handle Zod validation errors
    if (err instanceof zod_1.ZodError) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: err.issues.map((issue) => ({
                path: issue.path,
                message: issue.message,
            })),
        });
    }
    // Handle your custom API errors
    const apiError = err;
    const statusCode = apiError.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: apiError.message || "Internal Server Error",
        errors: apiError.errors || []
    });
};
exports.errorHandler = errorHandler;
