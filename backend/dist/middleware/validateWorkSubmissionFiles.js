"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateSubmissionFiles = void 0;
const ApiError_1 = require("../utils/ApiError");
const validateSubmissionFiles = (req, res, next) => {
    const files = req.files;
    const images = files.filter((file) => file.mimetype.startsWith("image/"));
    const videos = files.filter((file) => file.mimetype.startsWith("video/"));
    const pdfs = files.filter((file) => file.mimetype === "application/pdf");
    if (images.length > 3) {
        throw new ApiError_1.ApiError(400, "Maximum 3 images allowed");
    }
    if (videos.length > 1) {
        throw new ApiError_1.ApiError(400, "Maximum 1 video allowed");
    }
    if (pdfs.length > 1) {
        throw new ApiError_1.ApiError(400, "Maximum 1 PDF allowed");
    }
    next();
};
exports.validateSubmissionFiles = validateSubmissionFiles;
