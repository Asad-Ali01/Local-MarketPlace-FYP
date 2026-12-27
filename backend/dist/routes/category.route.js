"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const category_controller_1 = require("../controllers/category.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const multer_middleware_1 = require("../middleware/multer.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const express_1 = require("express");
const router = (0, express_1.Router)();
// Categories
router.route('/admin/category').post(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), multer_middleware_1.upload.single("icon"), category_controller_1.createCategory);
router.route('/admin/sub-category').post(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), multer_middleware_1.upload.single("icon"), category_controller_1.createSubCategory);
router.route('/admin/category').get(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin", "provider", "client"), category_controller_1.getAllCategories);
router.route('/admin/sub-category').get(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin", "provider"), category_controller_1.getAllSubCategories);
router.route('/admin/category/:categoryId').delete(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), category_controller_1.deleteCategory);
router.route('/admin/sub-category/:subCategoryId').delete(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), category_controller_1.deleteSubCategory);
exports.default = router;
