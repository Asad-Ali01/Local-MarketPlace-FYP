import multer, { FileFilterCallback } from "multer";
import path from "node:path";
import { ApiError } from "../utils/ApiError";

const storage = multer.memoryStorage();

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

const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (
    allowedExt.includes(ext) &&
    allowedTypes.includes(file.mimetype)
  ) {
    return cb(null, true);
  }

  return cb(
    new ApiError(400, "Only PDF, image, and video files are allowed")
  );
};

export const submissionUpload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB per file
  },
  fileFilter,
});