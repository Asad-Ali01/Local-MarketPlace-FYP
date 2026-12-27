"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_1 = require("../controllers/admin.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const multer_middleware_1 = require("../middleware/multer.middleware");
const router = (0, express_1.Router)();
const userUploadedFiles = multer_middleware_1.upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "front", maxCount: 1 },
    { name: "back", maxCount: 1 }
]);
// Admin login
router.route('/login').post(admin_controller_1.adminLogin);
router.route('/stats').post(admin_controller_1.adminStats);
// Get all users
router.route('/users').get(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), admin_controller_1.adminAllUsers);
// Delete one user
router.route('/users/:userId').delete(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), admin_controller_1.adminDeleteUser);
// Get one user
router.route('/users/:userId').get(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), admin_controller_1.adminUserDetails);
// Update one user
router.route('/users/:userId').patch(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), userUploadedFiles, admin_controller_1.adminEditUser);
exports.default = router;
