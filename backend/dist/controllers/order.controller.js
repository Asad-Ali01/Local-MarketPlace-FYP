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
exports.createWorkSubmissionController = exports.respondToDeadlineExtensionController = exports.requestRevisionController = exports.acceptDeliveryController = exports.createDeadlineExtensionController = exports.getAllOrdersController = exports.getOrderDetailsController = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const asynHandler_1 = require("../utils/asynHandler");
const ApiError_1 = require("../utils/ApiError");
const order_services_1 = require("../services/order.services");
const ApiRespose_1 = require("../utils/ApiRespose");
exports.getOrderDetailsController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { orderId } = req.params;
    // 1. Validate order ID
    if (!mongoose_1.default.Types.ObjectId.isValid(orderId)) {
        throw new ApiError_1.ApiError(400, "Invalid order ID");
    }
    // 2. Get authenticated user ID
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    if (!userId) {
        throw new ApiError_1.ApiError(401, "Authentication required");
    }
    // 3. Fetch order details
    const orderDetails = yield (0, order_services_1.getOrderDetailsService)(orderId, userId.toString());
    // 4. Send response
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, orderDetails, "Order details fetched successfully"));
}));
exports.getAllOrdersController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    // 1. Get authenticated user information
    const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const role = (_b = req.user) === null || _b === void 0 ? void 0 : _b.role;
    if (!userId) {
        throw new ApiError_1.ApiError(401, "Authentication required");
    }
    // 2. Validate role
    if (role !== "client" && role !== "provider") {
        throw new ApiError_1.ApiError(403, "You are not authorized to access orders");
    }
    // 3. Fetch orders
    const orders = yield (0, order_services_1.getAllOrdersService)(userId.toString(), role);
    // 4. Send response
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, orders, "Orders fetched successfully"));
}));
exports.createDeadlineExtensionController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { orderId } = req.params;
    const { requestedDeadline, reason } = req.body;
    // Get provider ID from authenticated user
    const providerId = req.user._id.toString();
    // Validate the date before passing it to the service
    const parsedDeadline = new Date(requestedDeadline);
    if (!requestedDeadline || Number.isNaN(parsedDeadline.getTime())) {
        throw new ApiError_1.ApiError(400, "Please provide a valid requested deadline");
    }
    // Call service
    const deadlineExtension = yield (0, order_services_1.createDeadlineExtensionService)(orderId, providerId, {
        requestedDeadline: parsedDeadline,
        reason,
    });
    return res.status(201).json(new ApiRespose_1.ApiResponse(201, deadlineExtension, "Deadline extension request created successfully"));
}));
exports.acceptDeliveryController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { orderId } = req.params;
    const clientId = req.user._id.toString();
    const order = yield (0, order_services_1.acceptDeliveryService)(orderId, clientId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, order, "Delivery accepted successfully"));
}));
exports.requestRevisionController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { orderId } = req.params;
    const { reason } = req.body;
    const clientId = req.user._id.toString();
    const order = yield (0, order_services_1.requestRevisionService)(orderId, clientId, { reason });
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, order, "Revision requested successfully"));
}));
exports.respondToDeadlineExtensionController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { orderId, extensionId } = req.params;
    const { status } = req.body;
    const clientId = req.user._id.toString();
    if (!["approved", "rejected"].includes(status)) {
        throw new ApiError_1.ApiError(400, "Status must be approved or rejected");
    }
    const extension = yield (0, order_services_1.respondToDeadlineExtensionService)(orderId, extensionId, clientId, { status });
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, extension, `Deadline extension request ${status} successfully`));
}));
exports.createWorkSubmissionController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { orderId } = req.params;
    const { message, links } = req.body;
    const submission = yield (0, order_services_1.createWorkSubmission)({
        orderId,
        providerId: req.user._id,
        message,
        links: links ? JSON.parse(links) : [],
        files: req.files || [],
    });
    return res.status(201).json(new ApiRespose_1.ApiResponse(201, submission, "Work submitted successfully"));
}));
