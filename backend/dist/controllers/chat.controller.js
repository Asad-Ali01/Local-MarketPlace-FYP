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
exports.getMessagesByConversation = exports.getConversationContext = exports.getAllMessagesByConversationId = exports.getAllMyConversations = exports.createConversation = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const chat_services_1 = require("../services/chat.services");
const ApiRespose_1 = require("../utils/ApiRespose");
const asynHandler_1 = require("../utils/asynHandler");
const ApiError_1 = require("../utils/ApiError");
const createConversation = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const clientId = req.user._id;
    const { providerId, gigId } = req.body;
    const { conversation } = yield (0, chat_services_1.createConversationService)(providerId, gigId, clientId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, conversation, "Conversation created successfully"));
}));
exports.createConversation = createConversation;
const getAllMyConversations = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user._id;
    const { conversations } = yield (0, chat_services_1.getAllMyConversationsService)(userId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, conversations, "All conversations fetched successfully"));
}));
exports.getAllMyConversations = getAllMyConversations;
const getAllMessagesByConversationId = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const conversationId = req.params.conversationId;
    if (!conversationId) {
        throw new ApiError_1.ApiError(400, "Conversation id is required");
    }
    const { messages } = yield (0, chat_services_1.getAllMessagesByConversationIdService)(conversationId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, messages, "All messages fetched successfully"));
}));
exports.getAllMessagesByConversationId = getAllMessagesByConversationId;
const getConversationContext = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { providerId, gigId } = req.query;
    const clientId = req.user._id.toString();
    if (!providerId || !gigId) {
        throw new ApiError_1.ApiError(400, "ProviderId and gigId both are required");
    }
    const response = yield (0, chat_services_1.getConversationContextService)(providerId, clientId, gigId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, response, "Conversation context fetched successfully"));
}));
exports.getConversationContext = getConversationContext;
const getMessagesByConversation = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const rawCursor = req.query.cursor;
    let rawLimit = req.query.limit;
    const conversationId = req.params.conversationId;
    const userId = req.user._id.toString();
    let limit;
    // validate conversation id
    if (typeof conversationId !== 'string' || !mongoose_1.default.isObjectIdOrHexString(conversationId)) {
        throw new ApiError_1.ApiError(400, "Invalid conversation ID.");
    }
    // Validate limit
    if (typeof rawLimit !== undefined) {
        if (typeof rawLimit !== "string" || rawLimit.trim() === "") {
            throw new ApiError_1.ApiError(400, "Invalid limit.");
        }
        limit = Number(rawLimit);
        if (!Number.isInteger(limit) || limit < 0) {
            throw new ApiError_1.ApiError(400, "Limit must be positive integer.");
        }
    }
    // Validate cursor
    let cursor;
    if (rawCursor !== undefined) {
        if (typeof rawCursor !== "string" || rawCursor.trim() === "") {
            throw new ApiError_1.ApiError(400, "Invalid cursor.");
        }
        cursor = rawCursor;
    }
    const result = yield (0, chat_services_1.getMessagesByConversationService)({ userId, conversationId, limit, cursor });
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, result, "Messages fetched successfully"));
}));
exports.getMessagesByConversation = getMessagesByConversation;
