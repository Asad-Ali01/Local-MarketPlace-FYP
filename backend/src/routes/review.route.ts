import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";
import { createReviewController, deleteReviewController, getGigReviewsController, getOrderReviewController, getProviderReviewsController, updateReviewController } from "../controllers/review.controller";


const router = Router();
router.post(
  "/:orderId",
  verifyJWT,
  authorizeRoles("client"),
  createReviewController
);
// Public: View provider reviews
router.get(
  "/provider/:providerId",
  getProviderReviewsController
);



// Authenticated client: Update review
router.patch(
  "/:reviewId",
  verifyJWT,
  authorizeRoles("client"),
  updateReviewController
);

// Order participants: Get order review
router.get(
  "/:orderId",
  verifyJWT,
  getOrderReviewController
);

// Admin only: Delete review
router.delete(
  "/:reviewId",
  verifyJWT,
  authorizeRoles("admin"),
  deleteReviewController
);


// Get gig reviews
router.get(
  "/gig/:gigId",
  getGigReviewsController,
);
export default router