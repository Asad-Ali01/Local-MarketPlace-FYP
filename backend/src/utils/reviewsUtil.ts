import { ApiError } from "./ApiError";

// Reusable rating validation
const validateRating = (rating: number) => {
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    throw new ApiError(400, "Rating must be an integer between 1 and 5");
  }
};

// Reusable comment validation
const validateComment = (comment?: string) => {
  if (comment !== undefined && comment.length > 1000) {
    throw new ApiError(400, "Review comment cannot exceed 1000 characters");
  }
};

export {validateComment,validateRating}