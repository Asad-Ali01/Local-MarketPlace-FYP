"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const job_controller_1 = require("../controllers/job.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const router = (0, express_1.Router)();
// Public routes
router.get('/open', auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), job_controller_1.getOpenJobsController);
// Client-only routes
router.post('/', auth_middleware_1.verifyJWT, job_controller_1.createJobController);
router.get('/mine', auth_middleware_1.verifyJWT, job_controller_1.getMyJobsController);
// Dynamic routes — keep these after specific routes
router.patch('/:jobId/cancel', auth_middleware_1.verifyJWT, job_controller_1.cancelJobController);
router.patch('/update-job/:jobId', auth_middleware_1.verifyJWT, job_controller_1.updateJobController);
router.get('/:jobId', job_controller_1.getJobByIdController);
exports.default = router;
