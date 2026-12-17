import { Router } from "express";
import {  getClientDashboardController, getClientProfileController, getProviderDashboardController, getProviderProfileController, loginUser, registerUser } from "../controllers/user.controller";
import { upload } from "../middleware/multer.middleware";
import { getAllCategories } from "../controllers/category.controller";
import { verifyJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";
const router = Router()

const registerUserUploadedFiles = upload.fields([
    { name: "avatar", maxCount:1},
    { name: "front", maxCount:1 },
    { name: "back", maxCount: 1}
])

router.route("/register").post(registerUserUploadedFiles,registerUser);
router.route("/login").post(loginUser);
router.route('/categories').get(getAllCategories)
// Client profile
router.get(
  "/client/:clientId/profile",
  getClientProfileController,
);


router.get(
  "/provider/:providerId/profile",
  getProviderProfileController
);

// fecth client dashbaord 
router.get(
  "/client/dashboard",
  verifyJWT,
  authorizeRoles("client"),
  getClientDashboardController,
);
// Fetch provider dashboard
router.get(
  "/provider/dashboard",
  verifyJWT,
  authorizeRoles("provider"),
  getProviderDashboardController,
);
export default router