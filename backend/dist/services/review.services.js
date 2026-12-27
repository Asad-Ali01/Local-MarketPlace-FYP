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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGigReviewsService = exports.getProviderReviewsService = exports.getReviewsByFilterService = exports.deleteReviewService = exports.getOrderReviewService = exports.updateReviewService = exports.createReviewService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const review_model_1 = __importDefault(require("../models/review.model"));
const ApiError_1 = require("../utils/ApiError");
const order_model_1 = require("../models/order.model");
const reviewsUtil_1 = require("../utils/reviewsUtil");
const user_model_1 = require("../models/user.model");
const gig_model_1 = require("../models/gig.model");
const createReviewService = (orderId, clientId, data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { rating } = data;
    const comment = (_a = data.comment) === null || _a === void 0 ? void 0 : _a.trim();
    // 1. Validate rating
    if (typeof rating !== "number" ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5) {
        throw new ApiError_1.ApiError(400, "Rating must be an integer between 1 and 5");
    }
    // 2. Validate comment
    if (comment && comment.length > 1000) {
        throw new ApiError_1.ApiError(400, "Review comment cannot exceed 1000 characters");
    }
    const session = yield mongoose_1.default.startSession();
    try {
        let createdReview = null;
        yield session.withTransaction(() => __awaiter(void 0, void 0, void 0, function* () {
            // 3. Find order belonging to this client
            const order = yield order_model_1.Order.findOne({
                _id: orderId,
                client: clientId,
            }).session(session);
            if (!order) {
                throw new ApiError_1.ApiError(404, "Order not found or you are not authorized");
            }
            // 4. Check order completion
            if (order.status !== "completed") {
                throw new ApiError_1.ApiError(400, "You can only review completed orders");
            }
            // 5. Prevent duplicate review
            const existingReview = yield review_model_1.default.findOne({
                order: order._id,
            }).session(session);
            if (existingReview) {
                throw new ApiError_1.ApiError(409, "You have already reviewed this order");
            }
            // 6. Create review
            const [review] = yield review_model_1.default.create([
                Object.assign({ order: order._id, client: order.client, provider: order.provider, rating,
                    comment }, (order.gig && { gig: order.gig })),
            ], { session });
            createdReview = review;
        }));
        return createdReview;
    }
    catch (error) {
        // Handle duplicate-key error from the unique order index
        if (error.code === 11000) {
            throw new ApiError_1.ApiError(409, "You have already reviewed this order");
        }
        throw error;
    }
    finally {
        yield session.endSession();
    }
});
exports.createReviewService = createReviewService;
const updateReviewService = (reviewId, clientId, data) => __awaiter(void 0, void 0, void 0, function* () {
    const { rating, comment } = data;
    // 1. Check whether at least one field was provided
    if (rating === undefined && comment === undefined) {
        throw new ApiError_1.ApiError(400, "Provide at least one field to update");
    }
    // 2. Validate rating
    if (rating !== undefined) {
        if (typeof rating !== "number" || !Number.isFinite(rating)) {
            throw new ApiError_1.ApiError(400, "Rating must be a valid number");
        }
        (0, reviewsUtil_1.validateRating)(rating);
    }
    // 3. Validate comment
    if (comment !== undefined) {
        if (typeof comment !== "string") {
            throw new ApiError_1.ApiError(400, "Comment must be a string");
        }
        (0, reviewsUtil_1.validateComment)(comment.trim());
    }
    // 4. Find review belonging to this client
    const review = yield review_model_1.default.findOne({
        _id: reviewId,
        client: clientId,
    });
    if (!review) {
        throw new ApiError_1.ApiError(404, "Review not found or you are not authorized");
    }
    // 5. Verify that the order is completed
    const order = yield order_model_1.Order.findById(review.order);
    if (!order || order.status !== "completed") {
        throw new ApiError_1.ApiError(400, "You can only edit reviews for completed orders");
    }
    // 6. Prepare update object
    const updateData = {};
    if (rating !== undefined) {
        updateData.rating = rating;
    }
    if (comment !== undefined) {
        updateData.comment = comment.trim();
    }
    // 7. Update review
    const updatedReview = yield review_model_1.default.findOneAndUpdate({
        _id: reviewId,
        client: clientId,
    }, updateData, {
        new: true,
        runValidators: true,
    });
    if (!updatedReview) {
        throw new ApiError_1.ApiError(404, "Review not found");
    }
    return updatedReview;
});
exports.updateReviewService = updateReviewService;
const getOrderReviewService = (orderId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const order = yield order_model_1.Order.findOne({
        _id: orderId,
        $or: [{ client: userId }, { provider: userId }],
    });
    if (!order) {
        throw new ApiError_1.ApiError(404, "Order not found or you are not authorized");
    }
    const review = yield review_model_1.default.findOne({
        order: order._id,
    })
        .populate("client", "name avatar")
        .populate("provider", "name avatar");
    return review;
});
exports.getOrderReviewService = getOrderReviewService;
// ========================================
// DELETE REVIEW (ADMIN ONLY)
// ========================================
const deleteReviewService = (reviewId) => __awaiter(void 0, void 0, void 0, function* () {
    const deletedReview = yield review_model_1.default.findByIdAndDelete(reviewId);
    if (!deletedReview) {
        throw new ApiError_1.ApiError(404, "Review not found");
    }
    return deletedReview;
});
exports.deleteReviewService = deleteReviewService;
const getReviewsByFilterService = (filter_1, ...args_1) => __awaiter(void 0, [filter_1, ...args_1], void 0, function* (filter, options = {}) {
    var _a, _b, _c, _d, _e;
    // 1. Handle pagination
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(options.limit) || 10));
    const skip = (page - 1) * limit;
    // 2. Fetch reviews and calculate rating statistics simultaneously
    const [reviews, ratingStats] = yield Promise.all([
        review_model_1.default.find(filter)
            .populate("client", "name avatar")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        review_model_1.default.aggregate([
            {
                $match: filter,
            },
            {
                $facet: {
                    summary: [
                        {
                            $group: {
                                _id: null,
                                averageRating: { $avg: "$rating" },
                                totalReviews: { $sum: 1 },
                            },
                        },
                    ],
                    distribution: [
                        {
                            $group: {
                                _id: "$rating",
                                count: { $sum: 1 },
                            },
                        },
                    ],
                },
            },
        ]),
    ]);
    // 3. Extract summary
    const summary = (_a = ratingStats[0]) === null || _a === void 0 ? void 0 : _a.summary[0];
    const averageRating = (_b = summary === null || summary === void 0 ? void 0 : summary.averageRating) !== null && _b !== void 0 ? _b : 0;
    const totalReviews = (_c = summary === null || summary === void 0 ? void 0 : summary.totalReviews) !== null && _c !== void 0 ? _c : 0;
    // 4. Generate rating distribution
    const distribution = (_e = (_d = ratingStats[0]) === null || _d === void 0 ? void 0 : _d.distribution) !== null && _e !== void 0 ? _e : [];
    const ratingDistribution = [5, 4, 3, 2, 1].map((star) => {
        var _a;
        const ratingData = distribution.find((item) => item._id === star);
        const count = (_a = ratingData === null || ratingData === void 0 ? void 0 : ratingData.count) !== null && _a !== void 0 ? _a : 0;
        return {
            star,
            count,
            percentage: totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0,
        };
    });
    // 5. Return common response
    const totalPages = Math.ceil(totalReviews / limit);
    return {
        reviews,
        stats: {
            averageRating: Number(averageRating.toFixed(1)),
            totalReviews,
            ratingDistribution,
        },
        pagination: {
            currentPage: page,
            limit,
            totalReviews,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        },
    };
});
exports.getReviewsByFilterService = getReviewsByFilterService;
const getProviderReviewsService = (providerId_1, ...args_1) => __awaiter(void 0, [providerId_1, ...args_1], void 0, function* (providerId, options = {}) {
    // 1. Check whether provider exists
    const provider = yield user_model_1.User.findById(providerId).select("_id");
    if (!provider) {
        throw new ApiError_1.ApiError(404, "Provider not found");
    }
    // 2. Reuse common service
    return (0, exports.getReviewsByFilterService)({ provider: provider._id }, options);
});
exports.getProviderReviewsService = getProviderReviewsService;
const getGigReviewsService = (gigId_1, ...args_1) => __awaiter(void 0, [gigId_1, ...args_1], void 0, function* (gigId, options = {}) {
    // 1. Check whether gig exists
    const gig = yield gig_model_1.Gig.findById(gigId).select("_id");
    if (!gig) {
        throw new ApiError_1.ApiError(404, "Gig not found");
    }
    // 2. Reuse common service
    return (0, exports.getReviewsByFilterService)({ gig: gig._id }, options);
});
exports.getGigReviewsService = getGigReviewsService;
