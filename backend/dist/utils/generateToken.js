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
exports.generateAccessAndRefreshToken = void 0;
const ApiError_1 = require("./ApiError");
const bcrypt_1 = __importDefault(require("bcrypt"));
const user_model_1 = require("../models/user.model");
const generateAccessAndRefreshToken = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield user_model_1.User.findById(userId);
        if (!user) {
            throw new ApiError_1.ApiError(404, "Failed to find user");
        }
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();
        const hashedRefreshToken = yield bcrypt_1.default.hash(refreshToken, 10);
        yield user_model_1.User.updateOne({ _id: user._id }, { $set: { refreshToken: hashedRefreshToken } });
        return { accessToken, refreshToken };
    }
    catch (error) {
        if (error instanceof ApiError_1.ApiError) {
            throw error;
        }
        console.log("Here is error: ", error);
        throw new ApiError_1.ApiError(500, "Something went wrong while generating access and refresh token");
    }
});
exports.generateAccessAndRefreshToken = generateAccessAndRefreshToken;
