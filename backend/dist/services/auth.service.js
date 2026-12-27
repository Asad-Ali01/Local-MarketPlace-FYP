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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordService = exports.logoutService = exports.refreshAcessTokenService = void 0;
const ApiError_1 = require("../utils/ApiError");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const generateToken_1 = require("../utils/generateToken");
const bcrypt_1 = __importDefault(require("bcrypt"));
const user_model_1 = require("../models/user.model");
const refreshAcessTokenService = (incomingRefreshToken) => __awaiter(void 0, void 0, void 0, function* () {
    if (!incomingRefreshToken) {
        throw new ApiError_1.ApiError(401, "No refresh token found");
    }
    if (!process.env.JWT_REFRESH_SECRET) {
        throw new ApiError_1.ApiError(500, "Failed to load refresh token secret from env");
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(incomingRefreshToken, process.env.JWT_REFRESH_SECRET);
        console.log("Decoded: ", decoded);
        const user = yield user_model_1.User.findOne({ _id: decoded._id });
        if (!user) {
            throw new ApiError_1.ApiError(404, "User not found");
        }
        if (!user.refreshToken) {
            throw new ApiError_1.ApiError(401, "Refresh token not found");
        }
        console.log("Incoming refreshToken: ", incomingRefreshToken, " User refreshToken: ", user.refreshToken);
        const isTokenValid = yield bcrypt_1.default.compare(incomingRefreshToken, user.refreshToken);
        console.log("IStokenValid: ", isTokenValid);
        if (!isTokenValid) {
            throw new ApiError_1.ApiError(401, "Invalid refresh token");
        }
        const { accessToken, refreshToken } = yield (0, generateToken_1.generateAccessAndRefreshToken)(user._id);
        const userObj = user.toObject();
        const { password, refreshToken: storedRefreshToken } = userObj, safeUser = __rest(userObj, ["password", "refreshToken"]);
        return { user: safeUser, accessToken, refreshToken };
    }
    catch (error) {
        if (error instanceof ApiError_1.ApiError) {
            throw error;
        }
        throw new ApiError_1.ApiError(500, "Server error");
    }
});
exports.refreshAcessTokenService = refreshAcessTokenService;
// Logout
const logoutService = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    console.log("ASad");
    const user = yield user_model_1.User.findByIdAndUpdate(userId, {
        $unset: { refreshToken: 1 }
    });
    return { user };
});
exports.logoutService = logoutService;
const resetPasswordService = (userId, data) => __awaiter(void 0, void 0, void 0, function* () {
    const { confirmPassword, newPassword, oldPassword } = data;
    if (![confirmPassword, newPassword, oldPassword].every(d => typeof (d) == "string" && d.trim())) {
        throw new ApiError_1.ApiError(400, "All fields are required");
    }
    if (newPassword !== confirmPassword) {
        throw new ApiError_1.ApiError(400, "New password and confirm password do not match");
    }
    const user = yield user_model_1.User.findById(userId);
    if (!user) {
        throw new ApiError_1.ApiError(404, "User not found");
    }
    const isSamePassword = yield bcrypt_1.default.compare(newPassword, user.password);
    if (isSamePassword) {
        throw new ApiError_1.ApiError(400, "New password cannot be the same as the current password.");
    }
    const isPasswordValid = yield (user === null || user === void 0 ? void 0 : user.isPasswordCorrect(oldPassword));
    if (isPasswordValid) {
        user.password = newPassword;
        user.save();
    }
    return {};
});
exports.resetPasswordService = resetPasswordService;
