
import { Router } from "express";

import {
  createProposalController,
  getSingleProposalController,
  withdrawProposalController,
  getProposalsByJobController,
  updateProposalStatusController,
  getMyProposalsProviderController,
  getMyProposalsClientController,
} from "../controllers/proposal.controller";

import { verifyJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import { createProposalSchema } from "../schema/proposal.schema";

const router = Router();

// Provider: Create proposal
router.post(
  "/:jobId",
  verifyJWT,
  authorizeRoles("provider"),
  validate(createProposalSchema),
  createProposalController
);

// Provider: Get all my proposals
router.get(
  "/my-proposals",
  verifyJWT,
  authorizeRoles("provider"),
  getMyProposalsProviderController
);

// Provider: Get recieved proposals
router.get(
  "/received-proposals",
  verifyJWT,
  authorizeRoles("client"),

  getMyProposalsClientController
);
// Provider: Withdraw proposal
router.patch(
  "/:proposalId/withdraw",
  verifyJWT,
  authorizeRoles("provider"),
  withdrawProposalController
);

// Provider: Get single proposal
router.get(
  "/:proposalId",
  verifyJWT,
  authorizeRoles("provider","client"),
  getSingleProposalController
);

// Client: Get all proposals for a specific job
router.get(
  "/job/:jobId",
  verifyJWT,
  authorizeRoles("client"),
  getProposalsByJobController
);


router.patch(
  "/:proposalId/status",
  verifyJWT,
  authorizeRoles("client"),
  updateProposalStatusController
);

export default router;
