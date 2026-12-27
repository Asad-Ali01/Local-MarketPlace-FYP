"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const multer_middleware_1 = require("../middleware/multer.middleware");
const category_controller_1 = require("../controllers/category.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const router = (0, express_1.Router)();
const registerUserUploadedFiles = multer_middleware_1.upload.fields([
    { name: "avatar", maxCount: 1 },
    { name: "front", maxCount: 1 },
    { name: "back", maxCount: 1 }
]);
router.route("/register").post(registerUserUploadedFiles, user_controller_1.registerUser);
router.route("/login").post(user_controller_1.loginUser);
router.route('/categories').get(category_controller_1.getAllCategories);
// Client profile
router.get("/client/:clientId/profile", user_controller_1.getClientProfileController);
router.get("/provider/:providerId/profile", user_controller_1.getProviderProfileController);
// fecth client dashbaord 
router.get("/client/dashboard", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("client"), user_controller_1.getClientDashboardController);
// Fetch provider dashboard
router.get("/provider/dashboard", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), user_controller_1.getProviderDashboardController);
exports.default = router;
