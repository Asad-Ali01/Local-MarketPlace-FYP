import { NextFunction } from "express";
import { ApiError } from "../utils/ApiError";

export const validateSubmissionFiles = (
  req: Express.Request,
  res: Express.Response,
  next: NextFunction
) => {
  const files = req.files as Express.Multer.File[];

  const images = files.filter((file) =>
    file.mimetype.startsWith("image/")
  );

  const videos = files.filter((file) =>
    file.mimetype.startsWith("video/")
  );

  const pdfs = files.filter(
    (file) => file.mimetype === "application/pdf"
  );

  if (images.length > 3) {
    throw new ApiError(400, "Maximum 3 images allowed");
  }

  if (videos.length > 1) {
    throw new ApiError(400, "Maximum 1 video allowed");
  }

  if (pdfs.length > 1) {
    throw new ApiError(400, "Maximum 1 PDF allowed");
  }

  next();
};