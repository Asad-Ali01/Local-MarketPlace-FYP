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
exports.isOnline = exports.sendInitialPresence = exports.notifyUserPresence = exports.getUserSockets = exports.removeSocket = exports.addUser = void 0;
const conversation_model_1 = require("../models/conversation.model");
const message_model_1 = require("../models/message.model");
const users = new Map();
const addUser = (userId, socket) => {
    let sockets = users.get(userId);
    const wasOffline = !sockets;
    if (!sockets) {
        sockets = new Set();
        // making set of sockets
        users.set(userId, sockets);
    }
    //    Adding socket to that sockets Set
    sockets.add(socket);
    return wasOffline;
};
exports.addUser = addUser;
const removeSocket = (userId, socket) => {
    const sockets = users.get(userId);
    if (!sockets) {
        return;
    }
    sockets.delete(socket);
    if (sockets.size === 0) {
        users.delete(userId);
        return true;
    }
    return false;
    // users.delete(userId);
};
exports.removeSocket = removeSocket;
const getUserSockets = (userId) => {
    return users.get(userId);
};
exports.getUserSockets = getUserSockets;
const notifyUserPresence = (userId, type) => __awaiter(void 0, void 0, void 0, function* () {
    const conversations = yield conversation_model_1.Conversation.find({
        "members.user": userId,
    }).lean();
    console.log("Here is userID: ", userId);
    for (const conversation of conversations) {
        const otherUserId = conversation.members.find((member) => member.user.toString() !== userId);
        if (!otherUserId) {
            continue;
        }
        const otherUserSockets = (0, exports.getUserSockets)(otherUserId.user.toString());
        if (!otherUserSockets || otherUserSockets.size === 0) {
            console.log("No active socket for peer");
            continue;
        }
        otherUserSockets === null || otherUserSockets === void 0 ? void 0 : otherUserSockets.forEach((otherSocket) => {
            console.log("HEre is type: ", type);
            if (otherSocket && otherSocket.readyState === WebSocket.OPEN) {
                otherSocket.send(JSON.stringify({
                    type,
                    payload: {
                        userId: userId,
                    },
                }));
            }
        });
    }
});
exports.notifyUserPresence = notifyUserPresence;
const sendInitialPresence = (userId, socket) => __awaiter(void 0, void 0, void 0, function* () {
    // First find all conversations related to current connected user
    const conversations = yield conversation_model_1.Conversation.find({ "members.user": userId }).lean();
    // Set to store already login users id realted to login user
    const onlineUserIds = new Set();
    const unreadCounts = new Map();
    for (const conversation of conversations) {
        for (const member of conversation.members) {
            const memberId = member.user.toString();
            // If the memberId is equal to current connected user then skip becuase we want the perosn who is talking to it 
            if (memberId === userId)
                continue;
            const sockets = (0, exports.getUserSockets)(memberId);
            const unreadCount = yield message_model_1.Message.countDocuments({
                conversation: conversation._id,
                receiver: userId,
                isRead: false
            });
            unreadCounts.set(String(conversation._id), unreadCount);
            if (sockets && sockets.size > 0) {
                onlineUserIds.add(memberId);
            }
        }
    }
    console.log("Online suer ids ", onlineUserIds);
    /*
    JavaScript Set objects cannot be directly serialized by JSON.stringify() (it will serialize a Set into an empty object {}).
    
    Converting the Set into an Array using the spread operator ([...onlineUserIds]) solves this because JSON.stringify() serializes arrays properly.
    */
    socket.send(JSON.stringify({
        type: "INITIAL_PRESENCE",
        payload: {
            userIds: [...onlineUserIds],
            unreadCounts: Object.fromEntries(unreadCounts)
        }
    }));
});
exports.sendInitialPresence = sendInitialPresence;
const isOnline = (currentUserId, receiverId, currentUserSocket) => {
    const isOnline = users.has(receiverId);
    if (isOnline) {
        if (currentUserSocket && currentUserSocket.readyState == WebSocket.OPEN) {
            currentUserSocket.send(JSON.stringify({
                type: "USER_ONLINE",
                payload: {
                    userId: receiverId
                }
            }));
        }
        const reciverSocket = (0, exports.getUserSockets)(receiverId);
        reciverSocket === null || reciverSocket === void 0 ? void 0 : reciverSocket.forEach((receiverSocket) => {
            if (reciverSocket && receiverSocket.readyState === WebSocket.OPEN) {
                receiverSocket.send(JSON.stringify({
                    type: "USER_ONLINE",
                    payload: {
                        userId: currentUserId
                    }
                }));
            }
        });
    }
};
exports.isOnline = isOnline;
