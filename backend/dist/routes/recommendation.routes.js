"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const recommendation_controller_1 = require("../controllers/recommendation.controller");
const router = (0, express_1.Router)();
router.get("/job/:jobId", auth_middleware_1.verifyJWT, recommendation_controller_1.getJobRecommendationsController);
router.get("/gig/:gigId", auth_middleware_1.verifyJWT, recommendation_controller_1.getGigRecommendationsController);
exports.default = router;
