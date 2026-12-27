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
exports.getMessagesByConversationService = exports.getConversationContextService = exports.getAllMessagesByConversationIdService = exports.getAllMyConversationsService = exports.createConversationService = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const conversation_model_1 = require("../models/conversation.model");
const message_model_1 = require("../models/message.model");
const user_model_1 = require("../models/user.model");
const gig_model_1 = require("../models/gig.model");
const ApiError_1 = require("../utils/ApiError");
const sharedUtil_1 = require("../utils/sharedUtil");
const createConversationService = (providerId, gigId, clientId) => __awaiter(void 0, void 0, void 0, function* () {
    let conversation = yield conversation_model_1.Conversation.findOne({
        "members.user": { $all: [providerId, clientId] },
        gig: gigId,
    })
        .populate("members", "name avatar role")
        .populate("gig", "title startingPrice");
    if (conversation) {
        return { conversation };
    }
    conversation = yield conversation_model_1.Conversation.create({
        members: [
            {
                user: providerId,
            },
            {
                user: clientId,
            },
        ],
        gig: gigId,
    });
    yield conversation.populate("members", "name avatar role");
    yield conversation.populate("gig", "title startingPrice");
    return { conversation };
});
exports.createConversationService = createConversationService;
const getAllMyConversationsService = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const conversations = yield conversation_model_1.Conversation.find({
        "members.user": userId,
    })
        .populate("members.user", "name avatar role")
        .populate("gig", "title startingPrice")
        .sort({ lastMessageAt: -1 });
    console.log("Here is conversations: ", conversations);
    return { conversations };
});
exports.getAllMyConversationsService = getAllMyConversationsService;
const getAllMessagesByConversationIdService = (conversationId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!mongoose_1.Types.ObjectId.isValid(conversationId)) {
        throw new Error("Invalid conversation ID");
    }
    const messages = yield message_model_1.Message.find({ conversation: conversationId })
        .populate("sender", "name avatar")
        .sort({ createdAt: 1 });
    return { messages };
});
exports.getAllMessagesByConversationIdService = getAllMessagesByConversationIdService;
const getConversationContextService = (providerId, clientId, gigId) => __awaiter(void 0, void 0, void 0, function* () {
    const conversation = yield conversation_model_1.Conversation.findOne({
        gig: gigId,
        members: {
            $all: [
                { $elemMatch: { user: providerId } },
                { $elemMatch: { user: clientId } },
            ],
        },
    })
        .populate("members.user", "name avatar role")
        .populate("members.lastReadMessage")
        .populate("gig", "title startingPrice")
        .lean();
    if (conversation) {
        return { conversation };
    }
    const provider = yield user_model_1.User.findById(providerId)
        .select("_id name avatar")
        .lean();
    if (!provider) {
        throw new ApiError_1.ApiError(404, "Provider not found");
    }
    const gig = yield gig_model_1.Gig.findById(gigId)
        .select("_id title startingPrice")
        .lean();
    if (!gig) {
        throw new ApiError_1.ApiError(404, "Gig not found");
    }
    return { provider, gig };
});
exports.getConversationContextService = getConversationContextService;
const getMessagesByConversationService = (_a) => __awaiter(void 0, [_a], void 0, function* ({ userId, conversationId, limit, cursor, }) {
    const safeLimit = (0, sharedUtil_1.getPaginationLimit)(limit);
    const decodedCursor = (0, sharedUtil_1.decodeCursor)(cursor);
    const filter = {
        conversation: conversationId,
        $or: [
            { sender: new mongoose_1.default.Types.ObjectId(userId) },
            { receiver: new mongoose_1.default.Types.ObjectId(userId) },
        ],
    };
    if (decodedCursor) {
        filter.$and = [
            (0, sharedUtil_1.buildCursorFilter)(decodedCursor),
        ];
    }
    const documents = yield message_model_1.Message.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(safeLimit + 1)
        .populate("sender", "name avatar");
    const { results, hasMore, nextCursor, } = (0, sharedUtil_1.getPaginationResult)(documents, safeLimit);
    // Database results are newest-first.
    // The chat UI needs oldest-first within each fetched page.
    results.reverse();
    return {
        messages: results,
        hasMore,
        nextCursor,
    };
});
exports.getMessagesByConversationService = getMessagesByConversationService;
