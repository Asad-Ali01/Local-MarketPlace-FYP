
import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "./ApiError";
import { Types } from "mongoose";
import { Readable } from "node:stream";
import { ISubmissionAttachment } from "../models/workSubmission.model";
export const getFileType = (
  mimetype: string
): ISubmissionAttachment["type"] => {
  if (mimetype.startsWith("image/")) return "image";

  if (mimetype.startsWith("video/")) return "video";

  if (mimetype === "application/pdf") return "document";

  throw new ApiError(400, "Unsupported file type");
};
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;

}

const uploadToCloudinary = async (
  file: Express.Multer.File,
  userId: Types.ObjectId | string,
  folder: string
) => {
  if (!file) return undefined;

  try {
    const result = await new Promise<CloudinaryUploadResult>(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: `${folder}/${userId}`,
            resource_type: "auto",
          },
          (error, result) => {
            if (error) {
              return reject(error);
            }

            if (!result) {
              return reject(
                new Error("Cloudinary returned no result")
              );
            }

            resolve({
              secure_url: result.secure_url,
              public_id: result.public_id,
            });
          }
        );

        Readable.from([file.buffer]).pipe(uploadStream);
      }
    );

    return {
      url: result.secure_url,
      public_id: result.public_id,
    };

  } catch (error) {
    console.log("Cloudinary error: ", error);

    throw new ApiError(500, "Failed to upload file to Cloudinary");
  }
};

const deleteFromCloudinary = async (
  public_id: string,

) => {
  if (!public_id) return;

  try {
    return await cloudinary.uploader.destroy(public_id, {
      invalidate: true,
    });

  } catch (error) {
    console.log("Failed to delete file from Cloudinary", error);

    throw new ApiError(500, "Failed to delete file from Cloudinary");
  }
};

export { uploadToCloudinary, deleteFromCloudinary };
