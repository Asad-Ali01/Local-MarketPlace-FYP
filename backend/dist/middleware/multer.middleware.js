"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
const node_path_1 = __importDefault(require("node:path"));
const ApiError_1 = require("../utils/ApiError");
const storage = multer_1.default.memoryStorage();
const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
const allowedExt = [".jpg", ".jpeg", ".png"];
const fileFilter = (req, file, cb) => {
    const ext = node_path_1.default.extname(file.originalname).toLocaleLowerCase();
    console.log("Here is file: ", file);
    if (allowedExt.includes(ext) &&
        allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    }
    else {
        cb(new ApiError_1.ApiError(400, "Only JPG, JPEG, PNG are allowed"));
    }
};
exports.upload = (0, multer_1.default)({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter
});
