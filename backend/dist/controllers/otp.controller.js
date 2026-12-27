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
exports.resetPassword = exports.otpVerify = exports.otpSend = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const asynHandler_1 = require("../utils/asynHandler");
const ApiError_1 = require("../utils/ApiError");
const user_model_1 = require("../models/user.model");
const otp_model_1 = require("../models/otp.model");
const emailSend_1 = require("../utils/emailSend");
const ApiRespose_1 = require("../utils/ApiRespose");
const otpSend = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const email = req.params.email;
    if (!email) {
        throw new ApiError_1.ApiError(400, "Email is required");
    }
    const user = yield user_model_1.User.findOne({ email });
    if (!user) {
        throw new ApiError_1.ApiError(404, "User does not exist");
    }
    if (user.role == "admin") {
        throw new ApiError_1.ApiError(400, "Cannot send otp");
    }
    // prevent OTP spam
    yield otp_model_1.OTP.deleteMany({ email });
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = yield bcrypt_1.default.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    yield otp_model_1.OTP.create({
        email,
        otp: hashedOtp,
        expiresAt
    });
    yield emailSend_1.transporter.sendMail({
        from: process.env.EMAIL,
        to: email,
        subject: "Password Reset OTP",
        text: `Your OTP Code is ${otp}. It expires in 5 minutes`
    });
    return res.status(201).json(new ApiRespose_1.ApiResponse(201, {}, "Otp send successfully"));
}));
exports.otpSend = otpSend;
const otpVerify = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { email, otp } = req.body;
    if (!otp) {
        throw new ApiError_1.ApiError(400, "OTP is requried");
    }
    if (!email) {
        throw new ApiError_1.ApiError(400, "Email is requried");
    }
    const record = yield otp_model_1.OTP.findOne({ email });
    if (!record) {
        throw new ApiError_1.ApiError(400, "Invalid OTP");
    }
    const isMatch = yield bcrypt_1.default.compare(otp, record === null || record === void 0 ? void 0 : record.otp);
    if (!isMatch) {
        throw new ApiError_1.ApiError(400, "Invalid OTP");
    }
    if (record.expiresAt.getTime() < Date.now()) {
        throw new ApiError_1.ApiError(400, "OTP is expired");
    }
    if (!process.env.JWT_ACCESS_SECRET) {
        throw new ApiError_1.ApiError(500, "ACCESS_TOKEN_SECRET is not defined");
    }
    const resetToken = jsonwebtoken_1.default.sign({ email }, process.env.JWT_ACCESS_SECRET, { expiresIn: "5m" });
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, { resetToken }, "OTP verified successfully"));
}));
exports.otpVerify = otpVerify;
const resetPassword = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { newPassword, confirmPassword } = req.body;
    const token = (_a = req.headers.authorization) === null || _a === void 0 ? void 0 : _a.split(" ")[1];
    if (!token) {
        throw new ApiError_1.ApiError(400, "Token is missing");
    }
    if (!process.env.JWT_ACCESS_SECRET) {
        throw new ApiError_1.ApiError(500, "ACCESS_TOKEN_SECRET is not defined");
    }
    if (!newPassword || !confirmPassword) {
        throw new ApiError_1.ApiError(400, "New Password and confirm password both required");
    }
    if (newPassword !== confirmPassword) {
        throw new ApiError_1.ApiError(400, "New password and confirm password do not match");
    }
    const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_ACCESS_SECRET);
    const email = decoded.email;
    const user = yield user_model_1.User.findOne({ email });
    if (!user) {
        throw new ApiError_1.ApiError(404, "User not found");
    }
    user.password = newPassword;
    yield user.save();
    otp_model_1.OTP.deleteMany({ email });
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "Password reset successfully. Please login with new password"));
}));
exports.resetPassword = resetPassword;
