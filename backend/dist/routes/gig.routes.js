"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_middleware_1 = require("../middleware/multer.middleware");
const gig_controller_1 = require("../controllers/gig.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const router = (0, express_1.Router)();
const gigUploadedFiles = multer_middleware_1.upload.fields([
    { name: "images", maxCount: 3 },
    { name: "avatar", maxCount: 1 }
]);
// Create Gig
router.route('/').post(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider", "admin"), gigUploadedFiles, gig_controller_1.createGig);
// update gig
router.route('/:providerId').patch(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider", "admin"), gigUploadedFiles, gig_controller_1.updateGig);
// Gigs detailed fetched for admin dashbaord
router.route('/').get(auth_middleware_1.verifyJWT, gig_controller_1.getGigsDetails);
// provider dashbaord stats
router.route('/dashboard/:providerId').get(auth_middleware_1.verifyJWT, gig_controller_1.providerDashBoardStats);
// Get All Gigs By Category
router.route('/category/:slug').get(gig_controller_1.getAllGigsByCategory);
// Get All gigs for provider by provider id
router.route('/provider/:providerId').get(gig_controller_1.getAllMyGigs);
// Delete gig
router.route('/:gigId').delete(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider", "admin"), gig_controller_1.deleteGig);
router.route('/details/:gigId').get(gig_controller_1.getGigDetailsByGigId);
router.route('/location/search').get(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), gig_controller_1.getLocationSuggestions);
router.route('/name').get(auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("provider"), gig_controller_1.getGigNamesByProviderId);
exports.default = router;
