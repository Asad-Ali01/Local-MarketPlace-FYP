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
exports.verifyAccessToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const user_model_1 = require("../models/user.model");
const ApiError_1 = require("./ApiError");
const verifyAccessToken = (token) => __awaiter(void 0, void 0, void 0, function* () {
    if (!process.env.JWT_ACCESS_SECRET) {
        throw new ApiError_1.ApiError(500, "Access token secret is undefined");
    }
    try {
        const decodedToken = jsonwebtoken_1.default.verify(token, process.env.JWT_ACCESS_SECRET);
        if (!(decodedToken === null || decodedToken === void 0 ? void 0 : decodedToken._id)) {
            throw new ApiError_1.ApiError(401, "Invalid access token");
        }
        const user = yield user_model_1.User.findById(decodedToken._id).select("-password -refreshToken");
        if (!user) {
            throw new ApiError_1.ApiError(401, "Invalid access token");
        }
        return user;
    }
    catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new ApiError_1.ApiError(401, "Access token expired");
        }
        throw new ApiError_1.ApiError(401, "Invalid access token");
    }
});
exports.verifyAccessToken = verifyAccessToken;
