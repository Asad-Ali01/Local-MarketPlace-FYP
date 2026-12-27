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
exports.verifyJWT = void 0;
const asynHandler_1 = require("../utils/asynHandler");
const ApiError_1 = require("../utils/ApiError");
const verifyAccessToken_1 = require("../utils/verifyAccessToken");
const verifyJWT = (0, asynHandler_1.asyncHandler)((req, _, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const token = req.cookies.accessToken ||
        ((_a = req.header("Authorization")) === null || _a === void 0 ? void 0 : _a.replace("Bearer", "").trim());
    if (!token) {
        throw new ApiError_1.ApiError(401, "Unauthorized request");
    }
    const user = yield (0, verifyAccessToken_1.verifyAccessToken)(token);
    req.user = user;
    next();
}));
exports.verifyJWT = verifyJWT;
