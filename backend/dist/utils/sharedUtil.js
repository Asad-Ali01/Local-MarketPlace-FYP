"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaginationResult = exports.encodeCursor = exports.buildCursorFilter = exports.decodeCursor = exports.getPaginationLimit = exports.validateObjectId = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ApiError_1 = require("../utils/ApiError");
const validateObjectId = (id, fieldName) => {
    if (!mongoose_1.Types.ObjectId.isValid(id)) {
        throw new ApiError_1.ApiError(400, `Invalid ${fieldName}`);
    }
};
exports.validateObjectId = validateObjectId;
const getPaginationLimit = (limit) => {
    if (limit === undefined)
        return 20;
    if (!Number.isSafeInteger(limit) || limit < 1) {
        throw new ApiError_1.ApiError(400, "Limit must be a positive integer.");
    }
    return Math.min(limit, 50);
};
exports.getPaginationLimit = getPaginationLimit;
const decodeCursor = (cursor) => {
    if (cursor === undefined)
        return null;
    try {
        const decoded = JSON.parse(Buffer.from(cursor, "base64").toString("utf-8"));
        if (!decoded ||
            typeof decoded.createdAt !== "string" ||
            Number.isNaN(Date.parse(decoded.createdAt)) ||
            typeof decoded._id !== "string" ||
            !mongoose_1.default.isObjectIdOrHexString(decoded._id)) {
            throw new Error("Invalid cursor");
        }
        return {
            createdAt: decoded.createdAt,
            _id: decoded._id,
        };
    }
    catch (_a) {
        throw new ApiError_1.ApiError(400, "Invalid pagination cursor.");
    }
};
exports.decodeCursor = decodeCursor;
const buildCursorFilter = (cursor) => {
    const createdAt = new Date(cursor.createdAt);
    const _id = new mongoose_1.default.Types.ObjectId(cursor._id);
    return {
        $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: _id } }],
    };
};
exports.buildCursorFilter = buildCursorFilter;
const encodeCursor = (data) => {
    return Buffer.from(JSON.stringify(data)).toString("base64");
};
exports.encodeCursor = encodeCursor;
const getPaginationResult = (documents, limit) => {
    const hasMore = documents.length > limit;
    const results = documents.slice(0, limit);
    const lastDocument = results[results.length - 1];
    const nextCursor = hasMore && lastDocument
        ? (0, exports.encodeCursor)({
            createdAt: lastDocument.createdAt.toISOString(),
            _id: lastDocument._id.toString(),
        })
        : null;
    return {
        results,
        hasMore,
        nextCursor
    };
};
exports.getPaginationResult = getPaginationResult;
