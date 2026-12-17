
import { Router } from "express";

import {
  acceptDeliveryController,
  createDeadlineExtensionController,
    createWorkSubmissionController,
    getAllOrdersController,
  getOrderDetailsController,
  requestRevisionController,
  respondToDeadlineExtensionController,
} from "../controllers/order.controller";
import { verifyJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";
import { submissionUpload } from "../middleware/workSubmissionUpload";
import { validateSubmissionFiles } from "../middleware/validateWorkSubmissionFiles";



const router = Router();

// Get all orders for the authenticated client/provider
router.get("/", verifyJWT, authorizeRoles("client",'provider'),getAllOrdersController);

// Get one order with complete details
router.get("/:orderId",verifyJWT,authorizeRoles("client",'provider'), verifyJWT, getOrderDetailsController);
router.post(
  "/:orderId/deadline-extensions",
  verifyJWT,
  authorizeRoles("provider"),
  createDeadlineExtensionController,
);

router.patch(
  "/:orderId/accept-delivery",
  verifyJWT,
  authorizeRoles("client"),
  acceptDeliveryController,
);

router.patch(
  "/:orderId/request-revision",
  verifyJWT,
  authorizeRoles("client"),
  requestRevisionController,
);

router.patch(
  "/:orderId/deadline-extensions/:extensionId/respond",
  verifyJWT,
  authorizeRoles("client"),
  respondToDeadlineExtensionController,
);

router.post(
  "/:orderId/submissions",
  verifyJWT,
  submissionUpload.array("attachments", 5),
  validateSubmissionFiles,
  createWorkSubmissionController
);

export default router;
