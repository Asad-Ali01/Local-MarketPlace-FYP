
import { Router } from "express";

import {
  createProposalController,
  getMyProposalsController,
  getSingleProposalController,
  withdrawProposalController,
  getProposalsByJobController,
  updateProposalStatusController,
  getProviderProfileController,
} from "../controllers/proposal.controller";

import { verifyJWT } from "../middleware/auth.middleware";
import { authorrizeRoles } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import { createProposalSchema } from "../schema/proposal.schema";

const router = Router();

// Provider: Create proposal
router.post(
  "/:jobId",
  verifyJWT,
  authorrizeRoles("provider"),
  validate(createProposalSchema),
  createProposalController
);

// Provider: Get all my proposals
router.get(
  "/mine",
  verifyJWT,
  authorrizeRoles("provider"),
  getMyProposalsController
);

// Provider: Withdraw proposal
router.patch(
  "/:proposalId/withdraw",
  verifyJWT,
  authorrizeRoles("provider"),
  withdrawProposalController
);

// Provider: Get single proposal
router.get(
  "/:proposalId",
  verifyJWT,
  authorrizeRoles("provider"),
  getSingleProposalController
);

// Client: Get all proposals for a specific job
router.get(
  "/job/:jobId",
  verifyJWT,
  authorrizeRoles("client"),
  getProposalsByJobController
);


router.patch(
  "/:proposalId/status",
  verifyJWT,
  authorrizeRoles("client"),
  updateProposalStatusController
);
router.get(
  "/:providerId/profile",
  getProviderProfileController
);
export default router;
