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
exports.resetPassword = exports.Logout = exports.refreshAccessToken = void 0;
const auth_service_1 = require("../services/auth.service");
const ApiError_1 = require("../utils/ApiError");
const ApiRespose_1 = require("../utils/ApiRespose");
const asynHandler_1 = require("../utils/asynHandler");
const cookieOptions_1 = require("../utils/cookieOptions");
const refreshAccessToken = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const refreshtoken = req.cookies.refreshToken;
    console.log("Here is refreshToken: ", refreshtoken);
    const { user, accessToken, refreshToken } = yield (0, auth_service_1.refreshAcessTokenService)(refreshtoken);
    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions_1.cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions_1.cookieOptions)
        .json(new ApiRespose_1.ApiResponse(200, { user, accessToken }, "Access token refresh successfully"));
}));
exports.refreshAccessToken = refreshAccessToken;
const Logout = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user._id;
    console.log("TYpe of userID: ", typeof userId);
    if (!userId || typeof userId !== "object") {
        throw new ApiError_1.ApiError(400, "User id is required to logout ");
    }
    yield (0, auth_service_1.logoutService)(userId);
    res.clearCookie("accessToken", cookieOptions_1.cookieOptions);
    res.clearCookie("refreshToken", cookieOptions_1.cookieOptions);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "User logout successfully"));
}));
exports.Logout = Logout;
const resetPassword = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user._id;
    if (!userId) {
        throw new ApiError_1.ApiError(400, "Missing user id.");
    }
    yield (0, auth_service_1.resetPasswordService)(userId, req.body);
    res.clearCookie("accessToken", cookieOptions_1.cookieOptions);
    res.clearCookie("refreshToken", cookieOptions_1.cookieOptions);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "Password reset successfully"));
}));
exports.resetPassword = resetPassword;
