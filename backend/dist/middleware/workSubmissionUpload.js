"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.submissionUpload = void 0;
const multer_1 = __importDefault(require("multer"));
const node_path_1 = __importDefault(require("node:path"));
const ApiError_1 = require("../utils/ApiError");
const storage = multer_1.default.memoryStorage();
const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "video/mp4",
    "video/quicktime",
    "video/webm",
];
const allowedExt = [
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".pdf",
    ".mp4",
    ".mov",
    ".webm",
];
const fileFilter = (req, file, cb) => {
    const ext = node_path_1.default.extname(file.originalname).toLowerCase();
    if (allowedExt.includes(ext) &&
        allowedTypes.includes(file.mimetype)) {
        return cb(null, true);
    }
    return cb(new ApiError_1.ApiError(400, "Only PDF, image, and video files are allowed"));
};
exports.submissionUpload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50 MB per file
    },
    fileFilter,
});
