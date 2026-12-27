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
exports.createWorkSubmission = exports.respondToDeadlineExtensionService = exports.requestRevisionService = exports.acceptDeliveryService = exports.createDeadlineExtensionService = exports.getAllOrdersService = exports.getOrderDetailsService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const deadlineExtension_model_1 = require("../models/deadlineExtension.model");
const order_model_1 = require("../models/order.model");
const workSubmission_model_1 = require("../models/workSubmission.model");
const ApiError_1 = require("../utils/ApiError");
const cloudinary_1 = require("../utils/cloudinary");
const getOrderDetailsService = (orderId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    // 1. Find order and verify participant access
    const order = yield order_model_1.Order.findOne({
        _id: orderId,
        $or: [{ client: userId }, { provider: userId }],
    })
        .populate("client", "name avatar createdAt")
        .populate("provider", "name avatar createdAt")
        .lean();
    if (!order) {
        throw new ApiError_1.ApiError(404, "Order not found or you are not authorized to access it");
    }
    // 2. Fetch submission and deadline extension histories
    const [submissions, deadlineExtensions] = yield Promise.all([
        workSubmission_model_1.WorkSubmission.find({ order: order._id })
            .populate("provider", "name avatar")
            .sort({ createdAt: 1 })
            .lean(),
        deadlineExtension_model_1.DeadlineExtension.find({ order: order._id })
            .populate("requestedBy", "name avatar")
            .sort({ createdAt: 1 })
            .lean(),
    ]);
    // 3. Determine the other participant
    const isClient = order.client._id.toString() === userId;
    const participant = isClient ? order.provider : order.client;
    const participantRole = isClient ? "provider" : "client";
    // 4. Calculate participant statistics
    const [stats] = yield order_model_1.Order.aggregate([
        {
            $match: {
                [participantRole]: participant._id,
                status: "completed",
            },
        },
        {
            $group: {
                _id: null,
                totalOrdersCompleted: { $sum: 1 },
                totalAmount: { $sum: "$price" },
            },
        },
    ]);
    // 5. Prepare role-specific statistics
    const participantStats = Object.assign({ totalOrdersCompleted: (_a = stats === null || stats === void 0 ? void 0 : stats.totalOrdersCompleted) !== null && _a !== void 0 ? _a : 0 }, (participantRole === "provider"
        ? { revenue: (_b = stats === null || stats === void 0 ? void 0 : stats.totalAmount) !== null && _b !== void 0 ? _b : 0 }
        : { moneySpent: (_c = stats === null || stats === void 0 ? void 0 : stats.totalAmount) !== null && _c !== void 0 ? _c : 0 }));
    // 6. Return complete order details
    return {
        order,
        submissions,
        deadlineExtensions,
        participant,
        participantRole,
        participantStats,
    };
});
exports.getOrderDetailsService = getOrderDetailsService;
const getAllOrdersService = (userId, role) => __awaiter(void 0, void 0, void 0, function* () {
    const filter = role === "client" ? { client: userId } : { provider: userId };
    const orders = yield order_model_1.Order.find(filter)
        .select("orderNumber title status price budgetType estimatedDuration deadline deliveryDate createdAt client provider")
        .populate(role === "client"
        ? { path: "provider", select: "name avatar" }
        : { path: "client", select: "name avatar" })
        .sort({ createdAt: -1 })
        .lean();
    return orders;
});
exports.getAllOrdersService = getAllOrdersService;
const createDeadlineExtensionService = (orderId, providerId, data) => __awaiter(void 0, void 0, void 0, function* () {
    // 1. Find the order and verify provider ownership
    const order = yield order_model_1.Order.findOne({
        _id: orderId,
        provider: providerId,
    });
    if (!order) {
        throw new ApiError_1.ApiError(404, "Order not found or you are not authorized");
    }
    // 2. Check whether the order allows extension requests
    if (!["in_progress", "revision"].includes(order.status)) {
        throw new ApiError_1.ApiError(400, "Deadline extensions are not allowed for this order status");
    }
    // 3. Ensure the order has an existing deadline
    if (!order.deadline) {
        throw new ApiError_1.ApiError(400, "This order does not have an existing deadline");
    }
    // 4. Validate the requested deadline
    const requestedDeadline = new Date(data.requestedDeadline);
    if (requestedDeadline <= order.deadline) {
        throw new ApiError_1.ApiError(400, "Requested deadline must be later than the current deadline");
    }
    // 5. Check for an existing pending extension
    const existingRequest = yield deadlineExtension_model_1.DeadlineExtension.findOne({
        order: order._id,
        status: "pending",
    });
    if (existingRequest) {
        throw new ApiError_1.ApiError(409, "A pending deadline extension request already exists");
    }
    // 6. Create the deadline extension request
    try {
        const deadlineExtension = yield deadlineExtension_model_1.DeadlineExtension.create({
            order: order._id,
            requestedBy: providerId,
            previousDeadline: order.deadline,
            requestedDeadline,
            reason: data.reason,
        });
        return deadlineExtension;
    }
    catch (error) {
        // 7. Handle concurrent requests using the unique index
        if (error.code === 11000) {
            throw new ApiError_1.ApiError(409, "A pending deadline extension request already exists");
        }
        throw error;
    }
});
exports.createDeadlineExtensionService = createDeadlineExtensionService;
const acceptDeliveryService = (orderId, clientId) => __awaiter(void 0, void 0, void 0, function* () {
    const order = yield order_model_1.Order.findOne({
        _id: orderId,
        client: clientId,
    });
    if (!order) {
        throw new ApiError_1.ApiError(404, "Order not found or you are not authorized");
    }
    if (order.status !== "delivered") {
        throw new ApiError_1.ApiError(400, "Only delivered orders can be accepted");
    }
    order.status = "completed";
    yield order.save();
    return order;
});
exports.acceptDeliveryService = acceptDeliveryService;
const requestRevisionService = (orderId, clientId, data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const reason = (_a = data.reason) === null || _a === void 0 ? void 0 : _a.trim();
    // 1. Validate revision reason
    if (!reason || reason.length < 10) {
        throw new ApiError_1.ApiError(400, "Revision reason must contain at least 10 characters");
    }
    if (reason.length > 1000) {
        throw new ApiError_1.ApiError(400, "Revision reason cannot exceed 1000 characters");
    }
    const session = yield mongoose_1.default.startSession();
    try {
        let updatedOrder = null;
        yield session.withTransaction(() => __awaiter(void 0, void 0, void 0, function* () {
            // 2. Find order belonging to this client
            const order = yield order_model_1.Order.findOne({
                _id: orderId,
                client: clientId,
            }).session(session);
            if (!order) {
                throw new ApiError_1.ApiError(404, "Order not found or you are not authorized");
            }
            // 3. Validate order status
            if (order.status !== "delivered") {
                throw new ApiError_1.ApiError(400, "Revision can only be requested for delivered orders");
            }
            // 4. Find the latest submission
            const latestSubmission = yield workSubmission_model_1.WorkSubmission.findOne({
                order: order._id,
            })
                .sort({ createdAt: -1 })
                .session(session);
            if (!latestSubmission) {
                throw new ApiError_1.ApiError(404, "No work submission found for this order");
            }
            // 5. Validate submission status
            if (latestSubmission.status !== "submitted") {
                throw new ApiError_1.ApiError(400, "Latest submission cannot be revised");
            }
            // 6. Update latest submission
            latestSubmission.status = "revision_requested";
            latestSubmission.revisionFeedback = reason;
            latestSubmission.reviewedAt = new Date();
            yield latestSubmission.save({ session });
            // 7. Update order
            order.status = "revision";
            order.revisionReason = reason;
            yield order.save({ session });
            updatedOrder = order;
        }));
        return updatedOrder;
    }
    finally {
        yield session.endSession();
    }
});
exports.requestRevisionService = requestRevisionService;
const respondToDeadlineExtensionService = (orderId, extensionId, clientId, data) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const order = yield order_model_1.Order.findOne({
            _id: orderId,
            client: clientId,
        }).session(session);
        if (!order) {
            throw new ApiError_1.ApiError(404, "Order not found or you are not authorized");
        }
        const extension = yield deadlineExtension_model_1.DeadlineExtension.findOne({
            _id: extensionId,
            order: order._id,
            status: "pending",
        }).session(session);
        if (!extension) {
            throw new ApiError_1.ApiError(404, "Pending deadline extension request not found");
        }
        if (!["approved", "rejected"].includes(data.status)) {
            throw new ApiError_1.ApiError(400, "Invalid deadline extension response");
        }
        extension.status = data.status;
        extension.respondedAt = new Date();
        if (data.status === "approved") {
            if (!order.deadline ||
                order.deadline.getTime() !==
                    extension.previousDeadline.getTime()) {
                throw new ApiError_1.ApiError(409, "The order deadline has changed. This request can no longer be approved");
            }
            if (!["in_progress", "revision"].includes(order.status)) {
                throw new ApiError_1.ApiError(400, "This order is not eligible for a deadline extension");
            }
            order.deadline = extension.requestedDeadline;
            yield order.save({ session });
        }
        yield extension.save({ session });
        yield session.commitTransaction();
        return extension;
    }
    catch (error) {
        yield session.abortTransaction();
        throw error;
    }
    finally {
        yield session.endSession();
    }
});
exports.respondToDeadlineExtensionService = respondToDeadlineExtensionService;
const createWorkSubmission = (_a) => __awaiter(void 0, [_a], void 0, function* ({ orderId, providerId, message, links = [], files = [], }) {
    if (!(message === null || message === void 0 ? void 0 : message.trim())) {
        throw new ApiError_1.ApiError(400, "Submission message is required");
    }
    const uploadedAssets = [];
    try {
        // 1. Upload attachments to Cloudinary
        const attachments = [];
        for (const file of files) {
            const result = yield (0, cloudinary_1.uploadToCloudinary)(file, providerId, "submissions");
            if (!result) {
                throw new ApiError_1.ApiError(500, "File upload failed");
            }
            uploadedAssets.push({
                public_id: result.public_id,
            });
            attachments.push({
                url: result.url,
                public_id: result.public_id,
                type: (0, cloudinary_1.getFileType)(file.mimetype),
                name: file.originalname,
            });
        }
        // 2. Start MongoDB transaction
        const session = yield mongoose_1.default.startSession();
        try {
            const submission = yield session.withTransaction(() => __awaiter(void 0, void 0, void 0, function* () {
                // 3. Find the order
                const order = yield order_model_1.Order.findById(orderId).session(session);
                if (!order) {
                    throw new ApiError_1.ApiError(404, "Order not found");
                }
                // 4. Verify provider ownership
                if (order.provider.toString() !== providerId.toString()) {
                    throw new ApiError_1.ApiError(403, "You are not authorized to submit work for this order");
                }
                // 5. Check order status
                if (!["in_progress", "revision"].includes(order.status)) {
                    throw new ApiError_1.ApiError(400, "Work cannot be submitted for this order");
                }
                // 6. Create work submission
                const [newSubmission] = yield workSubmission_model_1.WorkSubmission.create([
                    {
                        order: order._id,
                        provider: providerId,
                        message: message.trim(),
                        attachments,
                        links,
                        status: "submitted",
                    },
                ], { session });
                // 7. Update order status
                const updatedOrder = yield order_model_1.Order.updateOne({
                    _id: order._id,
                    status: order.status,
                }, {
                    $set: {
                        status: "delivered",
                    },
                }, { session });
                if (updatedOrder.modifiedCount !== 1) {
                    throw new ApiError_1.ApiError(409, "Order status changed. Please try again.");
                }
                return newSubmission;
            }));
            return submission;
        }
        finally {
            yield session.endSession();
        }
    }
    catch (error) {
        // 8. Clean up Cloudinary files if database operation fails
        yield Promise.allSettled(uploadedAssets.map((asset) => (0, cloudinary_1.deleteFromCloudinary)(asset.public_id)));
        throw error;
    }
});
exports.createWorkSubmission = createWorkSubmission;
