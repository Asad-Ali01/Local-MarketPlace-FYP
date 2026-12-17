import { createCategory, createSubCategory, deleteCategory, deleteSubCategory,  getAllCategories, getAllSubCategories } from "../controllers/category.controller";
import { verifyJWT } from "../middleware/auth.middleware";
import { upload } from "../middleware/multer.middleware";
import { authorizeRoles } from "../middleware/role.middleware";
import { Router } from "express";

const router = Router();
// Categories
router.route('/admin/category').post(verifyJWT,authorizeRoles("admin"),upload.single("icon"),createCategory);
router.route('/admin/sub-category').post(verifyJWT,authorizeRoles("admin"),upload.single("icon"),createSubCategory);
router.route('/admin/category').get(verifyJWT,authorizeRoles("admin","provider","client"),getAllCategories);
router.route('/admin/sub-category').get(verifyJWT,authorizeRoles("admin","provider"),getAllSubCategories);
router.route('/admin/category/:categoryId').delete(verifyJWT,authorizeRoles("admin"),deleteCategory);
router.route('/admin/sub-category/:subCategoryId').delete(verifyJWT,authorizeRoles("admin"),deleteSubCategory);

export default router