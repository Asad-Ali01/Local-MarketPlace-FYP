import { Router } from "express";
import { verifyJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";
import { createReviewController, deleteReviewController, getGigReviewsController, getOrderReviewController, getProviderReviewsController, updateReviewController } from "../controllers/review.controller";
import { getGigRecommendationsController, getJobRecommendationsController } from "../controllers/recommendation.controller";
import { getGigRecommendationsService } from "../services/recommendation.services";


const router = Router();

router.get(
  "/job/:jobId",
  verifyJWT,
  getJobRecommendationsController
);


router.get(
  "/gig/:gigId",
  verifyJWT,
  getGigRecommendationsController
);
export default router