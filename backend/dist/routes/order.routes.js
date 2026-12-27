"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const order_controller_1 = require("../controllers/order.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const workSubmissionUpload_1 = require("../middleware/workSubmissionUpload");
const validateWorkSubmissionFiles_1 = require("../middleware/validateWorkSubmissionFiles");
const router = (0, express_1.Router)();
// Get all orders for the authenticated client/provider
router.get("/", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client", 'provider'), order_controller_1.getAllOrdersController);
// Get one order with complete details
router.get("/:orderId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client", 'provider'), auth_middleware_1.verifyJWT, order_controller_1.getOrderDetailsController);
router.post("/:orderId/deadline-extensions", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), order_controller_1.createDeadlineExtensionController);
router.patch("/:orderId/accept-delivery", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), order_controller_1.acceptDeliveryController);
router.patch("/:orderId/request-revision", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), order_controller_1.requestRevisionController);
router.patch("/:orderId/deadline-extensions/:extensionId/respond", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), order_controller_1.respondToDeadlineExtensionController);
router.post("/:orderId/submissions", auth_middleware_1.verifyJWT, workSubmissionUpload_1.submissionUpload.array("attachments", 5), validateWorkSubmissionFiles_1.validateSubmissionFiles, order_controller_1.createWorkSubmissionController);
exports.default = router;
