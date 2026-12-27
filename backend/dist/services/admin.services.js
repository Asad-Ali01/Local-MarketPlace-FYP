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
exports.adminDeleteUserService = exports.adminUserDetailService = exports.adminLoginService = exports.adminGetStatsService = exports.adminEditUserService = exports.adminAllUsersDetailsService = void 0;
const user_model_1 = require("../models/user.model");
const ApiError_1 = require("../utils/ApiError");
const cloudinary_1 = require("../utils/cloudinary");
const generateToken_1 = require("../utils/generateToken");
const adminAllUsersDetailsService = (page, limit, filterStatus, searchUser) => __awaiter(void 0, void 0, void 0, function* () {
    const skip = (page - 1) * limit;
    const totalUsers = yield user_model_1.User.countDocuments();
    const query = {};
    if (filterStatus && filterStatus !== "all") {
        query.status = filterStatus;
    }
    if (searchUser) {
        query.$or = [
            { name: { $regex: searchUser, $options: "i" } },
            { email: { $regex: searchUser, $options: "i" } }
        ];
    }
    const users = yield user_model_1.User
        .find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .select("-password -refreshToken");
    return { users, totalUsers };
});
exports.adminAllUsersDetailsService = adminAllUsersDetailsService;
const adminDeleteUserService = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    yield user_model_1.User.deleteOne({ _id: userId });
    return {};
});
exports.adminDeleteUserService = adminDeleteUserService;
const adminLoginService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, password } = data;
    if ([email, password].some((field) => typeof field !== "string" || !field.trim())) {
        throw new ApiError_1.ApiError(400, "All fields are required");
    }
    const user = yield user_model_1.User.findOne({ email });
    if (!user) {
        throw new ApiError_1.ApiError(401, "Email or password is wrong");
    }
    if (user.role !== "admin") {
        throw new ApiError_1.ApiError(403, "Only admin can access this route");
    }
    const isPasswordValid = yield user.isPasswordCorrect(password);
    if (!isPasswordValid) {
        throw new ApiError_1.ApiError(401, "Email or password is wrong");
    }
    const { accessToken, refreshToken } = yield (0, generateToken_1.generateAccessAndRefreshToken)(user._id);
    const safeUser = yield user_model_1.User.findById(user._id).select("-password -refreshToken");
    return { safeUser, accessToken, refreshToken };
});
exports.adminLoginService = adminLoginService;
const adminGetStatsService = (range) => __awaiter(void 0, void 0, void 0, function* () {
    let startDate = new Date();
    let unit = "day";
    //  DATE RANGE SETTING
    if (range === "7d") {
        startDate.setDate(startDate.getDate() - 7);
        unit = "day";
    }
    else if (range === "30d") {
        startDate.setDate(startDate.getDate() - 30);
        unit = "day";
    }
    else if (range === "yearly") {
        startDate.setFullYear(startDate.getFullYear() - 1);
        unit = "month";
    }
    const stats = yield user_model_1.User.aggregate([
        {
            $match: {
                role: { $in: ["client", "provider"] },
                createdAt: { $gte: startDate },
            },
        },
        //  GROUP BY TIME + ROLE
        {
            $group: {
                _id: {
                    role: "$role",
                    period: {
                        $dateTrunc: {
                            date: "$createdAt",
                            unit: unit,
                        },
                    },
                },
                count: { $sum: 1 },
            },
        },
        {
            $sort: {
                "_id.period": 1
            }
        }
    ]);
    //   
    // FORMAT FOR FRONTEND
    const result = {};
    console.log("Here is stats: ", stats);
    //   Total Users
    const totalUsers = yield user_model_1.User.countDocuments();
    const pendingApprovals = yield user_model_1.User.countDocuments({
        status: "pending"
    });
    const approvedUsers = yield user_model_1.User.countDocuments({
        status: "approved"
    });
    const rejectedUsers = yield user_model_1.User.countDocuments({
        status: "rejected"
    });
    stats.forEach((item) => {
        const key = item._id.period.toISOString().split("T")[0];
        if (!result[key]) {
            result[key] = {
                label: key,
                clients: 0,
                providers: 0,
            };
        }
        if (item._id.role === "client") {
            result[key].clients = item.count;
        }
        if (item._id.role === "provider") {
            result[key].providers = item.count;
        }
    });
    return { results: Object.values(result), totalUsers, pendingApprovals, approvedUsers, rejectedUsers };
});
exports.adminGetStatsService = adminGetStatsService;
const adminUserDetailService = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.User.findOne({ _id: userId }).select("-password -refreshToken");
    return { user };
});
exports.adminUserDetailService = adminUserDetailService;
const adminEditUserService = (userId, body, files) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    const { name, email, role, status } = body;
    const isEmptyField = [name, email, role, status].every((d) => !d || !d.trim());
    const isEmptyFiles = !files || Object.keys(files).length === 0;
    if (isEmptyField && isEmptyFiles) {
        throw new ApiError_1.ApiError(400, "Nothing to update");
    }
    const user = yield user_model_1.User.findById(userId);
    if (!user) {
        throw new ApiError_1.ApiError(400, "User id is required");
    }
    //    Update text fields
    if (name)
        user.name = name;
    if (email)
        user.email = email;
    if (role)
        user.role = role;
    if (status)
        user.status = status;
    if (files) {
        if ((_a = files.avatar) === null || _a === void 0 ? void 0 : _a[0]) {
            let avatarFile = (_b = files.avatar) === null || _b === void 0 ? void 0 : _b[0];
            let deleteAvatarFile = user.avatar.public_id;
            const updatedAvatar = yield (0, cloudinary_1.uploadToCloudinary)(avatarFile, userId, "avatar");
            if (updatedAvatar) {
                user.avatar = updatedAvatar;
                yield (0, cloudinary_1.deleteFromCloudinary)(deleteAvatarFile);
            }
        }
        if ((_c = files.front) === null || _c === void 0 ? void 0 : _c[0]) {
            let frontFile = (_d = files.front) === null || _d === void 0 ? void 0 : _d[0];
            let deleteFrontFile = user.identityCard.front.public_id;
            const updatedFrontFile = yield (0, cloudinary_1.uploadToCloudinary)(frontFile, userId, "identityCard/front");
            if (updatedFrontFile) {
                user.identityCard.front = updatedFrontFile;
                yield (0, cloudinary_1.deleteFromCloudinary)(deleteFrontFile);
            }
        }
        if ((_e = files.back) === null || _e === void 0 ? void 0 : _e[0]) {
            let backFile = (_f = files.back) === null || _f === void 0 ? void 0 : _f[0];
            let deleteBackFile = user.identityCard.back.public_id;
            const updatedBackFile = yield (0, cloudinary_1.uploadToCloudinary)(backFile, userId, "identityCard/back");
            if (updatedBackFile) {
                user.identityCard.back = updatedBackFile;
                yield (0, cloudinary_1.deleteFromCloudinary)(deleteBackFile);
            }
        }
    }
    yield user.save();
    return { user };
});
exports.adminEditUserService = adminEditUserService;
