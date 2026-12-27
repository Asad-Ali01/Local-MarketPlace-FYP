"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const review_controller_1 = require("../controllers/review.controller");
const router = (0, express_1.Router)();
router.post("/:orderId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), review_controller_1.createReviewController);
// Public: View provider reviews
router.get("/provider/:providerId", review_controller_1.getProviderReviewsController);
// Authenticated client: Update review
router.patch("/:reviewId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), review_controller_1.updateReviewController);
// Order participants: Get order review
router.get("/:orderId", auth_middleware_1.verifyJWT, review_controller_1.getOrderReviewController);
// Admin only: Delete review
router.delete("/:reviewId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), review_controller_1.deleteReviewController);
// Get gig reviews
router.get("/gig/:gigId", review_controller_1.getGigReviewsController);
exports.default = router;
