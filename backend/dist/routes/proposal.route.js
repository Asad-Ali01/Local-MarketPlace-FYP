"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const proposal_controller_1 = require("../controllers/proposal.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const validate_middleware_1 = require("../middleware/validate.middleware");
const proposal_schema_1 = require("../schema/proposal.schema");
const router = (0, express_1.Router)();
// Provider: Create proposal
router.post("/:jobId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), (0, validate_middleware_1.validate)(proposal_schema_1.createProposalSchema), proposal_controller_1.createProposalController);
// Provider: Get all my proposals
router.get("/my-proposals", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), proposal_controller_1.getMyProposalsProviderController);
// Provider: Get recieved proposals
router.get("/received-proposals", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), proposal_controller_1.getMyProposalsClientController);
// Provider: Withdraw proposal
router.patch("/:proposalId/withdraw", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), proposal_controller_1.withdrawProposalController);
// Provider: Get single proposal
router.get("/:proposalId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider", "client"), proposal_controller_1.getSingleProposalController);
// Client: Get all proposals for a specific job
router.get("/job/:jobId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), proposal_controller_1.getProposalsByJobController);
router.patch("/:proposalId/status", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), proposal_controller_1.updateProposalStatusController);
exports.default = router;
