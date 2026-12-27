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
exports.getProviderDashboardController = exports.getClientDashboardController = exports.getClientProfileController = exports.getProviderProfileController = exports.loginUser = exports.registerUser = void 0;
const user_services_1 = require("../services/user.services");
const ApiRespose_1 = require("../utils/ApiRespose");
const asynHandler_1 = require("../utils/asynHandler");
const cookieOptions_1 = require("../utils/cookieOptions");
const mongoose_1 = __importDefault(require("mongoose"));
const ApiError_1 = require("../utils/ApiError");
const registerUser = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield (0, user_services_1.registerUserService)(req.body, req.files);
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(201, {}, "User created successfully"));
}));
exports.registerUser = registerUser;
const loginUser = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user, accessToken, refreshToken } = yield (0, user_services_1.loginUserService)(req.body);
    res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions_1.cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions_1.cookieOptions)
        .json(new ApiRespose_1.ApiResponse(200, { user, accessToken }, "User login successfully"));
}));
exports.loginUser = loginUser;
const getProviderProfileController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { providerId } = req.params;
    // Validate provider ID
    if (!mongoose_1.default.Types.ObjectId.isValid(providerId)) {
        throw new ApiError_1.ApiError(400, "Invalid provider ID");
    }
    // Call service
    const provider = yield (0, user_services_1.getProviderProfileService)(providerId);
    // Check whether provider exists
    if (!provider) {
        throw new ApiError_1.ApiError(404, "Provider not found");
    }
    return res
        .status(200)
        .json(new ApiRespose_1.ApiResponse(200, provider, "Provider profile fetched successfully"));
}));
exports.getProviderProfileController = getProviderProfileController;
const getClientProfileController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { clientId } = req.params;
    const result = yield (0, user_services_1.getClientProfileService)(clientId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, result, "Client profile fetched successfully"));
}));
exports.getClientProfileController = getClientProfileController;
const getClientDashboardController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const clientId = req.user._id;
    const result = yield (0, user_services_1.getClientDashboardService)(clientId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, result, "Client dashboard fetched successfully"));
}));
exports.getClientDashboardController = getClientDashboardController;
const getProviderDashboardController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const providerId = req.user._id;
    const result = yield (0, user_services_1.getProviderDashboardService)(providerId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, result, "Provider dashboard fetched successfully"));
}));
exports.getProviderDashboardController = getProviderDashboardController;
