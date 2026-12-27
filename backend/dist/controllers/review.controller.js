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
exports.getGigReviewsController = exports.getProviderReviewsController = exports.deleteReviewController = exports.getOrderReviewController = exports.updateReviewController = exports.createReviewController = void 0;
const review_services_1 = require("../services/review.services");
const asynHandler_1 = require("../utils/asynHandler");
const ApiRespose_1 = require("../utils/ApiRespose");
// ========================================
// CREATE REVIEW
// ========================================
exports.createReviewController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { orderId } = req.params;
    const clientId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const review = yield (0, review_services_1.createReviewService)(orderId, clientId.toString(), req.body);
    res.status(201).json(new ApiRespose_1.ApiResponse(201, review, "Review submitted successfully"));
}));
// ========================================
// UPDATE REVIEW
// ========================================
exports.updateReviewController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { reviewId } = req.params;
    const clientId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const updatedReview = yield (0, review_services_1.updateReviewService)(reviewId, clientId.toString(), req.body);
    res.status(200).json(new ApiRespose_1.ApiResponse(200, updatedReview, "Review updated successfully"));
}));
// ========================================
// GET REVIEW BY ORDER
// ========================================
exports.getOrderReviewController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { orderId } = req.params;
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const review = yield (0, review_services_1.getOrderReviewService)(orderId, userId.toString());
    res.status(200).json(new ApiRespose_1.ApiResponse(200, review, "Order review fetched successfully"));
}));
// ========================================
// DELETE REVIEW (ADMIN ONLY)
// ========================================
exports.deleteReviewController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { reviewId } = req.params;
    const deletedReview = yield (0, review_services_1.deleteReviewService)(reviewId);
    res.status(200).json(new ApiRespose_1.ApiResponse(200, deletedReview, "Review deleted successfully"));
}));
// ========================================
// GET PROVIDER REVIEWS
// ========================================
exports.getProviderReviewsController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { providerId } = req.params;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const result = yield (0, review_services_1.getProviderReviewsService)(providerId, { page, limit });
    res.status(200).json(new ApiRespose_1.ApiResponse(200, result, "Provider reviews fetched successfully"));
}));
exports.getGigReviewsController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { gigId } = req.params;
    const { page, limit } = req.query;
    const result = yield (0, review_services_1.getGigReviewsService)(gigId, {
        page: Number(page) || 1,
        limit: Number(limit) || 10,
    });
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, result, "Gig reviews fetched successfully"));
}));
