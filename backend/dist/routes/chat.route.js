"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const chat_controller_1 = require("../controllers/chat.controller");
const router = (0, express_1.Router)();
router.route("/conversations").post(auth_middleware_1.verifyJWT, chat_controller_1.createConversation);
router.route("/conversations").get(auth_middleware_1.verifyJWT, chat_controller_1.getAllMyConversations);
// Get All messages
router.route("/:conversationId/messages").get(auth_middleware_1.verifyJWT, chat_controller_1.getAllMessagesByConversationId);
// Get Conversation Context if exists then return if not then give provider and gig basic info
router.route("/conversations/context").get(auth_middleware_1.verifyJWT, chat_controller_1.getConversationContext);
// get messages by conversation using cursor
router.route("/conversations/messages/:conversationId").get(auth_middleware_1.verifyJWT, chat_controller_1.getMessagesByConversation);
exports.default = router;
