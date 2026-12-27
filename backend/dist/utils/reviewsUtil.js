"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateRating = exports.validateComment = void 0;
const ApiError_1 = require("./ApiError");
// Reusable rating validation
const validateRating = (rating) => {
    if (typeof rating !== "number" ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5) {
        throw new ApiError_1.ApiError(400, "Rating must be an integer between 1 and 5");
    }
};
exports.validateRating = validateRating;
// Reusable comment validation
const validateComment = (comment) => {
    if (comment !== undefined && comment.length > 1000) {
        throw new ApiError_1.ApiError(400, "Review comment cannot exceed 1000 characters");
    }
};
exports.validateComment = validateComment;
