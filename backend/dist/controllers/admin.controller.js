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
exports.adminEditUser = exports.adminUserDetails = exports.adminDeleteUser = exports.adminAllUsers = exports.adminStats = exports.adminLogin = void 0;
const ApiRespose_1 = require("../utils/ApiRespose");
const asynHandler_1 = require("../utils/asynHandler");
const ApiError_1 = require("../utils/ApiError");
const cookieOptions_1 = require("../utils/cookieOptions");
const admin_services_1 = require("../services/admin.services");
const adminLogin = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { safeUser, accessToken, refreshToken } = yield (0, admin_services_1.adminLoginService)(req.body);
    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions_1.cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions_1.cookieOptions)
        .json(new ApiRespose_1.ApiResponse(200, { user: safeUser, accessToken }, "Admin login successfully"));
}));
exports.adminLogin = adminLogin;
const adminStats = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { range } = req.body;
    const { results, totalUsers, pendingApprovals, approvedUsers, rejectedUsers } = yield (0, admin_services_1.adminGetStatsService)(range);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, { results, totalUsers, pendingApprovals, approvedUsers, rejectedUsers }, "Filter applied successfully"));
}));
exports.adminStats = adminStats;
const adminAllUsers = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, filterStatus, searchUser } = req.query;
    if (typeof filterStatus !== "string" || typeof searchUser !== "string") {
        throw new ApiError_1.ApiError(400, "Filter value or search value is not string");
    }
    const { users, totalUsers } = yield (0, admin_services_1.adminAllUsersDetailsService)(Number(page), Number(limit), filterStatus, searchUser);
    res.status(200).json(new ApiRespose_1.ApiResponse(200, { users, totalUsers }, "User fetched successfully"));
}));
exports.adminAllUsers = adminAllUsers;
const adminDeleteUser = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = req.params;
    if (!userId || typeof userId !== "string") {
        throw new ApiError_1.ApiError(400, "User Id is requried to delete user");
    }
    yield (0, admin_services_1.adminDeleteUserService)(userId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "User deleted successfully"));
}));
exports.adminDeleteUser = adminDeleteUser;
const adminUserDetails = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = req.params;
    if (!userId || typeof userId !== "string") {
        throw new ApiError_1.ApiError(400, "User id is requried to delete user");
    }
    const { user } = yield (0, admin_services_1.adminUserDetailService)(userId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, { user }, "User fetched successfully"));
}));
exports.adminUserDetails = adminUserDetails;
// USer edit
const adminEditUser = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId } = req.params;
    console.log("Body: ", req.body);
    if (!userId || typeof userId !== "string") {
        throw new ApiError_1.ApiError(400, "User id is required to delete user");
    }
    const { user } = yield (0, admin_services_1.adminEditUserService)(userId, req.body, req.files);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, { user }, "User updated successfully"));
}));
exports.adminEditUser = adminEditUser;
