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
exports.getClientDashboardService = exports.getProviderProfileService = exports.getClientProfileService = exports.getAllCategoriesService = exports.loginUserService = exports.registerUserService = exports.getProviderDashboardService = void 0;
const mongoose_1 = require("mongoose");
const cloudinary_1 = require("../utils/cloudinary");
const generateToken_1 = require("../utils/generateToken");
const category_model_1 = require("../models/category.model");
const ApiError_1 = require("../utils/ApiError");
const user_model_1 = require("../models/user.model");
const gig_model_1 = require("../models/gig.model");
const order_model_1 = require("../models/order.model");
const review_model_1 = __importDefault(require("../models/review.model"));
const proposal_model_1 = __importDefault(require("../models/proposal.model"));
const registerUserService = (data, files) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { name, email, password, confirmPassword, role } = data;
    const allowedRoles = ["client", "provider"];
    if (!allowedRoles.includes(role)) {
        throw new ApiError_1.ApiError(400, "Invalid role. Must be 'client' or 'provider'");
    }
    const normalizedRole = role;
    const uploadedFiles = (files || {});
    if ([name, email, password, confirmPassword].some((field) => typeof field === "string" && !field.trim())) {
        throw new ApiError_1.ApiError(400, "All fields are required");
    }
    if (password !== confirmPassword) {
        throw new ApiError_1.ApiError(400, "Password do not match");
    }
    const existedUser = yield user_model_1.User.findOne({ email });
    if (existedUser) {
        throw new ApiError_1.ApiError(400, "User already exists");
    }
    if (normalizedRole === "provider" &&
        (!uploadedFiles.avatar || !uploadedFiles.front || !uploadedFiles.back)) {
        throw new ApiError_1.ApiError(400, "All files are required");
    }
    const userId = new mongoose_1.Types.ObjectId();
    let avatarUpload;
    let frontUpload;
    let backUpload;
    if ((_a = uploadedFiles.avatar) === null || _a === void 0 ? void 0 : _a[0]) {
        avatarUpload = yield (0, cloudinary_1.uploadToCloudinary)(uploadedFiles.avatar[0], userId, "users/avatar");
    }
    if (normalizedRole === "provider") {
        frontUpload = yield (0, cloudinary_1.uploadToCloudinary)(uploadedFiles.front[0], userId, "users/identityCard/front");
        backUpload = yield (0, cloudinary_1.uploadToCloudinary)(uploadedFiles.back[0], userId, "users/identityCard/back");
    }
    if (normalizedRole === "provider" &&
        (!avatarUpload || !frontUpload || !backUpload)) {
        throw new ApiError_1.ApiError(500, "Failed to get files data");
    }
    const user = yield user_model_1.User.create(Object.assign({ _id: userId, name,
        password,
        email, role: normalizedRole, avatar: avatarUpload }, (normalizedRole === "provider"
        ? {
            identityCard: {
                front: frontUpload,
                back: backUpload,
            },
        }
        : {})));
    return user;
});
exports.registerUserService = registerUserService;
const loginUserService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    let { email, password } = data;
    email = email === null || email === void 0 ? void 0 : email.toLowerCase().trim();
    if ([email, password].some(field => typeof field !== "string" || !field.trim())) {
        throw new ApiError_1.ApiError(400, "All fields are required");
    }
    const user = yield user_model_1.User.findOne({ email });
    if (!user) {
        throw new ApiError_1.ApiError(400, "Incorrect email or password");
    }
    const isPasswordValid = yield user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError_1.ApiError(400, "Incorrect email or password");
    }
    if (user.status !== "approved") {
        throw new ApiError_1.ApiError(403, "Account not approved yet");
    }
    if (user.role === "admin") {
        throw new ApiError_1.ApiError(401, "Incorrect email or password");
    }
    const { accessToken, refreshToken } = yield (0, generateToken_1.generateAccessAndRefreshToken)(user._id);
    console.log(refreshToken);
    const safeUser = yield user_model_1.User.findById(user._id).select("-password -refreshToken -status");
    return { user: safeUser, accessToken, refreshToken };
});
exports.loginUserService = loginUserService;
const getAllCategoriesService = () => __awaiter(void 0, void 0, void 0, function* () {
    const allCategories = yield category_model_1.Category.aggregate([
        {
            $lookup: {
                from: "subcategories",
                localField: "_id",
                foreignField: "category",
                as: "subCategories"
            }
        }
    ]);
    return { allCategories };
});
exports.getAllCategoriesService = getAllCategoriesService;
const getClientProfileService = (clientId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // 1. Find client
    const client = yield user_model_1.User.findOne({
        _id: clientId,
        role: "client",
    })
        .select("name avatar createdAt")
        .lean();
    if (!client) {
        throw new ApiError_1.ApiError(404, "Client not found");
    }
    // 2. Calculate client statistics
    const statsResult = yield order_model_1.Order.aggregate([
        {
            $match: {
                client: client._id,
            },
        },
        {
            $group: {
                _id: null,
                totalOrders: {
                    $sum: 1,
                },
                completedOrders: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "completed"] },
                            1,
                            0,
                        ],
                    },
                },
                cancelledOrders: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "cancelled"] },
                            1,
                            0,
                        ],
                    },
                },
                totalSpent: {
                    $sum: {
                        $cond: [
                            { $eq: ["$status", "completed"] },
                            "$price",
                            0,
                        ],
                    },
                },
            },
        },
    ]);
    // 3. Default statistics when client has no orders
    const stats = (_a = statsResult[0]) !== null && _a !== void 0 ? _a : {
        totalOrders: 0,
        completedOrders: 0,
        cancelledOrders: 0,
        totalSpent: 0,
    };
    // 4. Return public client information
    return {
        client,
        stats: {
            totalOrders: stats.totalOrders,
            completedOrders: stats.completedOrders,
            cancelledOrders: stats.cancelledOrders,
            totalSpent: stats.totalSpent,
        },
    };
});
exports.getClientProfileService = getClientProfileService;
const getProviderProfileService = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    // 1. Validate provider ID
    if (!mongoose_1.Types.ObjectId.isValid(providerId)) {
        throw new ApiError_1.ApiError(400, "Invalid provider ID");
    }
    // 2. Find provider
    const provider = yield user_model_1.User.findOne({
        _id: providerId,
        role: "provider",
    })
        .select("name avatar createdAt")
        .lean();
    if (!provider) {
        throw new ApiError_1.ApiError(404, "Provider not found");
    }
    // 3. Fetch gigs, order statistics and review statistics
    const [gigs, orderStats, reviewStats] = yield Promise.all([
        // Published gigs
        gig_model_1.Gig.find({
            provider: provider._id,
            status: "published",
        })
            .select("title description images location status rating totalOrders totalReviews category subCategory startingPrice tags createdAt")
            .populate("category", "name slug")
            .populate("subCategory", "name slug")
            .sort({ createdAt: -1 })
            .lean(),
        // Order statistics
        order_model_1.Order.aggregate([
            {
                $match: {
                    provider: provider._id,
                },
            },
            {
                $group: {
                    _id: null,
                    totalOrders: {
                        $sum: 1,
                    },
                    completedOrders: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
                        },
                    },
                    cancelledOrders: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0],
                        },
                    },
                    totalEarnings: {
                        $sum: {
                            $cond: [{ $eq: ["$status", "completed"] }, "$price", 0],
                        },
                    },
                },
            },
        ]),
        // Review statistics
        review_model_1.default.aggregate([
            {
                $match: {
                    provider: provider._id,
                },
            },
            {
                $group: {
                    _id: null,
                    averageRating: {
                        $avg: "$rating",
                    },
                    totalReviews: {
                        $sum: 1,
                    },
                },
            },
        ]),
    ]);
    // 4. Handle empty aggregation results
    const orders = (_a = orderStats[0]) !== null && _a !== void 0 ? _a : {
        totalOrders: 0,
        completedOrders: 0,
        cancelledOrders: 0,
        totalEarnings: 0,
    };
    const reviews = (_b = reviewStats[0]) !== null && _b !== void 0 ? _b : {
        averageRating: 0,
        totalReviews: 0,
    };
    const totalGigs = yield gig_model_1.Gig.countDocuments({ provider: providerId });
    // 5. Return complete provider profile
    return Object.assign(Object.assign({}, provider), { gigs, stats: {
            totalOrders: orders.totalOrders,
            completedOrders: orders.completedOrders,
            cancelledOrders: orders.cancelledOrders,
            totalEarnings: orders.totalEarnings,
            averageRating: Number(reviews.averageRating.toFixed(1)),
            totalGigs,
            totalReviews: reviews.totalReviews,
        } });
});
exports.getProviderProfileService = getProviderProfileService;
const getClientDashboardService = (clientId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // 1. Validate client ID
    if (!mongoose_1.Types.ObjectId.isValid(clientId)) {
        throw new ApiError_1.ApiError(400, "Invalid client ID");
    }
    // 2. Verify client exists
    const client = yield user_model_1.User.findOne({
        _id: clientId,
        role: "client",
    })
        .select("_id")
        .lean();
    if (!client) {
        throw new ApiError_1.ApiError(404, "Client not found");
    }
    // 3. Calculate the last six months (Pakistan time)
    const now = new Date();
    // Convert current time to Pakistan time (UTC + 5)
    const pakistanTime = new Date(now.getTime() + 5 * 60 * 60 * 1000);
    const currentYear = pakistanTime.getUTCFullYear();
    const currentMonth = pakistanTime.getUTCMonth();
    // First day of the month, five months ago
    const startMonth = new Date(Date.UTC(currentYear, currentMonth - 5, 1));
    // Convert Pakistan midnight to UTC
    const startDate = new Date(startMonth.getTime() - 5 * 60 * 60 * 1000);
    // First day of next month
    const endMonth = new Date(Date.UTC(currentYear, currentMonth + 1, 1));
    const endDate = new Date(endMonth.getTime() - 5 * 60 * 60 * 1000);
    // 4. Generate all six month keys
    const months = [];
    for (let i = 0; i < 6; i++) {
        const date = new Date(Date.UTC(currentYear, currentMonth - 5 + i, 1));
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, "0");
        months.push(`${year}-${month}`);
    }
    // 5. Fetch dashboard data concurrently
    const [statsResult, recentOrders, monthlyResult] = yield Promise.all([
        // Overall dashboard statistics
        order_model_1.Order.aggregate([
            {
                $match: {
                    client: client._id,
                },
            },
            {
                $group: {
                    _id: null,
                    totalOrders: {
                        $sum: 1,
                    },
                    activeOrders: {
                        $sum: {
                            $cond: [
                                {
                                    $in: [
                                        "$status",
                                        [
                                            "pending",
                                            "in_progress",
                                            "delivered",
                                            "revision",
                                        ],
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    completedOrders: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "completed"] },
                                1,
                                0,
                            ],
                        },
                    },
                    totalSpent: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "completed"] },
                                "$price",
                                0,
                            ],
                        },
                    },
                },
            },
        ]),
        // Latest five orders
        order_model_1.Order.find({
            client: client._id,
        })
            .select("title orderNumber status price createdAt")
            .sort({ createdAt: -1 })
            .limit(5)
            .lean(),
        // Monthly order and spending statistics
        order_model_1.Order.aggregate([
            {
                $match: {
                    client: client._id,
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate,
                    },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$createdAt",
                            timezone: "Asia/Karachi",
                        },
                    },
                    totalOrders: {
                        $sum: 1,
                    },
                    totalSpent: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "completed"] },
                                "$price",
                                0,
                            ],
                        },
                    },
                },
            },
            {
                $sort: {
                    _id: 1,
                },
            },
        ]),
    ]);
    // 6. Default statistics if client has no orders
    const stats = (_a = statsResult[0]) !== null && _a !== void 0 ? _a : {
        totalOrders: 0,
        activeOrders: 0,
        completedOrders: 0,
        totalSpent: 0,
    };
    // 7. Map monthly results and include months with zero orders
    const monthlyStats = months.map((month) => {
        var _a, _b;
        const result = monthlyResult.find((item) => item._id === month);
        return {
            month,
            totalOrders: (_a = result === null || result === void 0 ? void 0 : result.totalOrders) !== null && _a !== void 0 ? _a : 0,
            totalSpent: (_b = result === null || result === void 0 ? void 0 : result.totalSpent) !== null && _b !== void 0 ? _b : 0,
        };
    });
    // 8. Return dashboard data
    return {
        stats: {
            totalOrders: stats.totalOrders,
            activeOrders: stats.activeOrders,
            completedOrders: stats.completedOrders,
            totalSpent: stats.totalSpent,
        },
        recentOrders,
        monthlyStats,
    };
});
exports.getClientDashboardService = getClientDashboardService;
const getProviderDashboardService = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    // 1. Validate provider ID
    if (!mongoose_1.Types.ObjectId.isValid(providerId)) {
        throw new ApiError_1.ApiError(400, "Invalid provider ID");
    }
    // 2. Verify provider exists
    const provider = yield user_model_1.User.findOne({
        _id: providerId,
        role: "provider",
    })
        .select("_id")
        .lean();
    if (!provider) {
        throw new ApiError_1.ApiError(404, "Provider not found");
    }
    // 3. Calculate the last six months (Pakistan time)
    const now = new Date();
    const pakistanTime = new Date(now.getTime() + 5 * 60 * 60 * 1000);
    const currentYear = pakistanTime.getUTCFullYear();
    const currentMonth = pakistanTime.getUTCMonth();
    const startMonth = new Date(Date.UTC(currentYear, currentMonth - 5, 1));
    const startDate = new Date(startMonth.getTime() - 5 * 60 * 60 * 1000);
    const endMonth = new Date(Date.UTC(currentYear, currentMonth + 1, 1));
    const endDate = new Date(endMonth.getTime() - 5 * 60 * 60 * 1000);
    // 4. Generate six month keys
    const months = [];
    for (let i = 0; i < 6; i++) {
        const date = new Date(Date.UTC(currentYear, currentMonth - 5 + i, 1));
        const year = date.getUTCFullYear();
        const month = String(date.getUTCMonth() + 1).padStart(2, "0");
        months.push(`${year}-${month}`);
    }
    // 5. Fetch dashboard data concurrently
    const [totalGigs, orderStatsResult, reviewStatsResult, recentOrders, recentProposals, monthlyResult,] = yield Promise.all([
        // Published gigs count
        gig_model_1.Gig.countDocuments({
            provider: provider._id,
            status: "published",
        }),
        // Overall order statistics
        order_model_1.Order.aggregate([
            {
                $match: {
                    provider: provider._id,
                },
            },
            {
                $group: {
                    _id: null,
                    totalOrders: {
                        $sum: 1,
                    },
                    activeOrders: {
                        $sum: {
                            $cond: [
                                {
                                    $in: [
                                        "$status",
                                        [
                                            "pending",
                                            "in_progress",
                                            "delivered",
                                            "revision",
                                        ],
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },
                    completedOrders: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "completed"] },
                                1,
                                0,
                            ],
                        },
                    },
                    totalEarnings: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "completed"] },
                                "$price",
                                0,
                            ],
                        },
                    },
                },
            },
        ]),
        // Review statistics
        review_model_1.default.aggregate([
            {
                $match: {
                    provider: provider._id,
                },
            },
            {
                $group: {
                    _id: null,
                    averageRating: {
                        $avg: "$rating",
                    },
                    totalReviews: {
                        $sum: 1,
                    },
                },
            },
        ]),
        // Latest five orders
        order_model_1.Order.find({
            provider: provider._id,
        })
            .select("title orderNumber status price createdAt")
            .sort({ createdAt: -1 })
            .limit(5)
            .lean(),
        // Latest five proposals
        proposal_model_1.default.find({
            provider: provider._id,
        })
            .select("job status proposedBudget budgetType estimatedDuration createdAt")
            .populate("job", "title")
            .sort({ createdAt: -1 })
            .limit(5)
            .lean(),
        // Monthly order activity and earnings
        order_model_1.Order.aggregate([
            {
                $match: {
                    provider: provider._id,
                    createdAt: {
                        $gte: startDate,
                        $lt: endDate,
                    },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$createdAt",
                            timezone: "Asia/Karachi",
                        },
                    },
                    totalOrders: {
                        $sum: 1,
                    },
                    totalEarnings: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "completed"] },
                                "$price",
                                0,
                            ],
                        },
                    },
                },
            },
            {
                $sort: {
                    _id: 1,
                },
            },
        ]),
    ]);
    // 6. Default values when no orders exist
    const orders = (_a = orderStatsResult[0]) !== null && _a !== void 0 ? _a : {
        totalOrders: 0,
        activeOrders: 0,
        completedOrders: 0,
        totalEarnings: 0,
    };
    // 7. Default values when no reviews exist
    const reviews = (_b = reviewStatsResult[0]) !== null && _b !== void 0 ? _b : {
        averageRating: 0,
        totalReviews: 0,
    };
    // 8. Fill missing months with zero values
    const monthlyStats = months.map((month) => {
        var _a, _b;
        const result = monthlyResult.find((item) => item._id === month);
        return {
            month,
            totalOrders: (_a = result === null || result === void 0 ? void 0 : result.totalOrders) !== null && _a !== void 0 ? _a : 0,
            totalEarnings: (_b = result === null || result === void 0 ? void 0 : result.totalEarnings) !== null && _b !== void 0 ? _b : 0,
        };
    });
    // 9. Return provider dashboard
    return {
        stats: {
            totalGigs,
            totalOrders: orders.totalOrders,
            activeOrders: orders.activeOrders,
            completedOrders: orders.completedOrders,
            totalEarnings: orders.totalEarnings,
            averageRating: Number(reviews.averageRating.toFixed(1)),
            totalReviews: reviews.totalReviews,
        },
        recentOrders,
        recentProposals,
        monthlyStats,
    };
});
exports.getProviderDashboardService = getProviderDashboardService;
