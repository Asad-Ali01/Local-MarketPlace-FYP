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
exports.initializeWebSocket = void 0;
const ws_1 = require("ws");
const verifyAccessToken_1 = require("../utils/verifyAccessToken");
const conversation_model_1 = require("../models/conversation.model");
const message_model_1 = require("../models/message.model");
const websocket_manager_1 = require("./websocket.manager");
const WS_CLOSE_CODES = {
    UNAUTHORIZED: 1008,
    TOKEN_EXPIRED: 4001,
};
const sendWebSocketError = (socket, message) => {
    if (socket.readyState === ws_1.WebSocket.OPEN) {
        socket.send(JSON.stringify({
            type: "ERROR",
            payload: { message },
        }));
    }
};
const getAccessTokenFromCookie = (request) => {
    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) {
        return null;
    }
    const cookies = cookieHeader.split(";");
    const accessTokenCookie = cookies.find((cookie) => cookie.trim().startsWith("accessToken="));
    if (!accessTokenCookie) {
        return null;
    }
    return accessTokenCookie.split("=")[1];
};
const initializeWebSocket = (server) => {
    const wss = new ws_1.WebSocketServer({
        server,
    });
    wss.on("connection", (socket, request) => __awaiter(void 0, void 0, void 0, function* () {
        console.log("=================================");
        console.log("CLIENT CONNECTED TO WEBSOCKET");
        console.log("=================================");
        try {
            const token = getAccessTokenFromCookie(request);
            if (!token) {
                console.log("No token. Closing connection.");
                socket.close(WS_CLOSE_CODES.UNAUTHORIZED, "Unauthorized");
                return;
            }
            const user = yield (0, verifyAccessToken_1.verifyAccessToken)(token);
            const authenticatedSocket = socket;
            authenticatedSocket.user = user;
            const becameOnline = (0, websocket_manager_1.addUser)(user._id.toString(), authenticatedSocket);
            // Send already connected userIds to user that is connected right now.
            yield (0, websocket_manager_1.sendInitialPresence)(user._id.toString(), authenticatedSocket);
            // Sending online status to frontend
            if (becameOnline) {
                (0, websocket_manager_1.notifyUserPresence)(user._id.toString(), "USER_ONLINE");
            }
            console.log("WebSocket authenticated: ", user._id.toString());
            console.log("Websocket client successfully");
            authenticatedSocket.on("message", (data) => __awaiter(void 0, void 0, void 0, function* () {
                const message = JSON.parse(data.toString());
                const { conversationId } = message.payload;
                const currentUserId = authenticatedSocket.user._id;
                const conversation = yield conversation_model_1.Conversation.findOne({
                    _id: conversationId,
                    "members.user": currentUserId,
                });
                if (!conversation) {
                    if (message.type == "SEND_MESSAGE") {
                        console.trace("Conversation creation starts here");
                        try {
                            const { providerId, gigId, text } = message.payload;
                            if (!providerId || !gigId) {
                                sendWebSocketError(authenticatedSocket, "providerId and gigId are required");
                                return;
                            }
                            let isExistedConversation = yield conversation_model_1.Conversation.findOne({
                                $and: [
                                    {
                                        "members.user": currentUserId,
                                    },
                                    {
                                        "members.user": providerId,
                                    },
                                    {
                                        gig: gigId,
                                    },
                                ],
                            });
                            if (isExistedConversation) {
                                sendWebSocketError(authenticatedSocket, "Conversation already exists");
                                return;
                            }
                            let newCreatedConversation = yield conversation_model_1.Conversation.create({
                                members: [
                                    {
                                        user: providerId,
                                    },
                                    {
                                        user: currentUserId,
                                    },
                                ],
                                gig: gigId,
                            });
                            if (newCreatedConversation) {
                                const newMessage = yield message_model_1.Message.create({
                                    conversation: newCreatedConversation._id,
                                    sender: currentUserId,
                                    receiver: providerId,
                                    content: text,
                                });
                                let newConversation = yield conversation_model_1.Conversation.findOneAndUpdate({
                                    _id: newCreatedConversation._id,
                                }, {
                                    lastMessage: newMessage.content,
                                    lastMessageAt: newMessage.createdAt,
                                })
                                    .populate("members.user", "name avatar role")
                                    .populate("gig", "title startingPrice")
                                    .populate("lastMessage", "");
                                // .populate("members.");
                                if (authenticatedSocket.readyState === ws_1.WebSocket.OPEN) {
                                    authenticatedSocket.send(JSON.stringify({
                                        type: "NEW_CONVERSATION",
                                        payload: {
                                            newCreatedConversation: newConversation,
                                            clientId: currentUserId,
                                        },
                                    }));
                                    authenticatedSocket.send(JSON.stringify({
                                        type: "NEW_MESSAGE",
                                        payload: newMessage,
                                    }));
                                    (0, websocket_manager_1.isOnline)(currentUserId.toString(), providerId === null || providerId === void 0 ? void 0 : providerId.toString(), authenticatedSocket);
                                }
                                const receiverSockets = (0, websocket_manager_1.getUserSockets)(providerId.toString());
                                receiverSockets === null || receiverSockets === void 0 ? void 0 : receiverSockets.forEach((receiverSocket) => {
                                    if (receiverSocket &&
                                        receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                                        receiverSocket.send(JSON.stringify({
                                            type: "NEW_CONVERSATION",
                                            payload: {
                                                newCreatedConversation: newConversation,
                                                clientId: currentUserId,
                                            },
                                        }));
                                        receiverSocket.send(JSON.stringify({
                                            type: "NEW_MESSAGE",
                                            payload: newMessage,
                                        }));
                                        receiverSocket.send(JSON.stringify({
                                            type: "INCREMENT_UNREAD_COUNT",
                                            payload: newConversation === null || newConversation === void 0 ? void 0 : newConversation._id,
                                        }));
                                    }
                                });
                            }
                        }
                        catch (error) {
                            console.error("Failed to create conversation", error);
                            sendWebSocketError(authenticatedSocket, "Message could not be sent");
                        }
                    }
                    return;
                }
                const receiverMember = conversation === null || conversation === void 0 ? void 0 : conversation.members.find((member) => member.user.toString() !== currentUserId.toString());
                const receiverId = receiverMember === null || receiverMember === void 0 ? void 0 : receiverMember.user;
                if (!receiverId) {
                    return;
                }
                const receiverSockets = (0, websocket_manager_1.getUserSockets)(receiverId.toString());
                //  notifyUserPresence(user._id.toString(),"USER_ONLINE")
                switch (message.type) {
                    case "TYPING":
                        // if (receiverSocket &&  receiverSocket.readyState == WebSocket.OPEN) {
                        receiverSockets === null || receiverSockets === void 0 ? void 0 : receiverSockets.forEach((receiverSocket) => {
                            if (receiverSocket &&
                                receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                                receiverSocket.send(JSON.stringify({
                                    type: "USER_TYPING",
                                    payload: {
                                        conversationId,
                                    },
                                }));
                            }
                        });
                        // }
                        break;
                    // Stop TYping
                    case "STOP_TYPING":
                        receiverSockets === null || receiverSockets === void 0 ? void 0 : receiverSockets.forEach((receiverSocket) => {
                            if (receiverSocket &&
                                receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                                receiverSocket.send(JSON.stringify({
                                    type: "USER_STOP_TYPING",
                                    payload: {
                                        conversationId,
                                    },
                                }));
                            }
                        });
                        break;
                    // Mark read messages
                    case "MARK_MESSAGES_READ":
                        // update isRead to true if current user read the messages
                        const updatedRead = yield message_model_1.Message.updateMany({
                            conversation: conversationId,
                            receiver: currentUserId,
                            isRead: false,
                        }, {
                            $set: {
                                isRead: true,
                            },
                        });
                        const lastMessage = yield message_model_1.Message.findOne({
                            conversation: conversationId,
                            receiver: currentUserId,
                            isRead: true,
                        })
                            .sort({ createdAt: -1 })
                            .select("_id createdAt")
                            .lean();
                        if (lastMessage) {
                            yield conversation_model_1.Conversation.findOneAndUpdate({
                                _id: conversationId,
                                "members.user": currentUserId,
                            }, {
                                $set: {
                                    "members.$.lastReadMessage": lastMessage._id,
                                    "members.$.lastReadAt": lastMessage.createdAt,
                                },
                            });
                        }
                        if (updatedRead.modifiedCount > 0) {
                            receiverSockets === null || receiverSockets === void 0 ? void 0 : receiverSockets.forEach((receiverSocket) => {
                                if (receiverSocket &&
                                    receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                                    receiverSocket.send(JSON.stringify({
                                        type: "MESSAGES_READ",
                                        payload: {
                                            conversationId,
                                        },
                                    }));
                                }
                            });
                        }
                        break;
                    // Send message
                    case "SEND_MESSAGE":
                        const { text } = message.payload;
                        if (!conversationId || !(text === null || text === void 0 ? void 0 : text.trim())) {
                            return;
                        }
                        if (!conversation) {
                            console.log("Conversation not found or user is not a member");
                            return;
                        }
                        conversation.lastMessage = text;
                        yield conversation.save();
                        const savedMessage = yield message_model_1.Message.create({
                            conversation: conversationId,
                            sender: currentUserId,
                            receiver: receiverId,
                            content: text.trim(),
                        });
                        yield savedMessage.populate("sender", "avatar name");
                        // Sending the Incremenr unread messaeg event
                        receiverSockets === null || receiverSockets === void 0 ? void 0 : receiverSockets.forEach((receiverSocket) => {
                            if (receiverSocket &&
                                receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                                receiverSocket.send(JSON.stringify({
                                    type: "INCREMENT_UNREAD_COUNT",
                                    payload: conversationId,
                                }));
                            }
                        });
                        receiverSockets === null || receiverSockets === void 0 ? void 0 : receiverSockets.forEach((receiverSocket) => {
                            if (receiverSocket &&
                                receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                                if (receiverSocket &&
                                    receiverSocket.readyState === ws_1.WebSocket.OPEN) {
                                    receiverSocket.send(JSON.stringify({
                                        type: "NEW_MESSAGE",
                                        payload: savedMessage,
                                    }));
                                }
                            }
                        });
                        if (authenticatedSocket.readyState === ws_1.WebSocket.OPEN) {
                            authenticatedSocket.send(JSON.stringify({
                                type: "NEW_MESSAGE",
                                payload: savedMessage,
                            }));
                        }
                        break;
                }
            }));
            authenticatedSocket.on("close", (code, reason) => __awaiter(void 0, void 0, void 0, function* () {
                console.log("Websocket client disconnected");
                console.log("Reason: ", reason.toString());
                console.log("Code: ", code);
                const becomeOffline = (0, websocket_manager_1.removeSocket)(user._id.toString(), authenticatedSocket);
                if (becomeOffline) {
                    (0, websocket_manager_1.notifyUserPresence)(user._id.toString(), "USER_OFFLINE");
                }
            }));
        }
        catch (error) {
            console.log("WebSocket authentication failed", error);
            socket.close(1008, "Unauthorized");
        }
    }));
    return wss;
};
exports.initializeWebSocket = initializeWebSocket;
