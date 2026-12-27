"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFromCloudinary = exports.uploadToCloudinary = exports.getFileType = void 0;
const cloudinary_1 = require("cloudinary");
const ApiError_1 = require("./ApiError");
const node_stream_1 = require("node:stream");
const getFileType = (mimetype) => {
    if (mimetype.startsWith("image/"))
        return "image";
    if (mimetype.startsWith("video/"))
        return "video";
    if (mimetype === "application/pdf")
        return "document";
    throw new ApiError_1.ApiError(400, "Unsupported file type");
};
exports.getFileType = getFileType;
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
const uploadToCloudinary = (file, userId, folder) => __awaiter(void 0, void 0, void 0, function* () {
    if (!file)
        return undefined;
    try {
        const result = yield new Promise((resolve, reject) => {
            const uploadStream = cloudinary_1.v2.uploader.upload_stream({
                folder: `${folder}/${userId}`,
                resource_type: "auto",
            }, (error, result) => {
                if (error) {
                    return reject(error);
                }
                if (!result) {
                    return reject(new Error("Cloudinary returned no result"));
                }
                resolve({
                    secure_url: result.secure_url,
                    public_id: result.public_id,
                });
            });
            node_stream_1.Readable.from([file.buffer]).pipe(uploadStream);
        });
        return {
            url: result.secure_url,
            public_id: result.public_id,
        };
    }
    catch (error) {
        console.log("Cloudinary error: ", error);
        throw new ApiError_1.ApiError(500, "Failed to upload file to Cloudinary");
    }
});
exports.uploadToCloudinary = uploadToCloudinary;
const deleteFromCloudinary = (public_id) => __awaiter(void 0, void 0, void 0, function* () {
    if (!public_id)
        return;
    try {
        return yield cloudinary_1.v2.uploader.destroy(public_id, {
            invalidate: true,
        });
    }
    catch (error) {
        console.log("Failed to delete file from Cloudinary", error);
        throw new ApiError_1.ApiError(500, "Failed to delete file from Cloudinary");
    }
});
exports.deleteFromCloudinary = deleteFromCloudinary;
