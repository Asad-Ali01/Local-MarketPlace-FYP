"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const contact_controller_1 = require("../controllers/contact.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const validateRequest_1 = __importDefault(require("../utils/validateRequest"));
const contact_schema_1 = require("../schema/contact.schema");
const router = (0, express_1.Router)();
// Public route
router.post("/", (0, validateRequest_1.default)(contact_schema_1.createContactSchema), contact_controller_1.createContact);
// Admin routes
router.get("/", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), contact_controller_1.getAllContacts);
router.get("/:contactId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), contact_controller_1.getContactById);
router.patch("/:contactId/status", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), contact_controller_1.updateContactStatus);
router.delete("/:contactId", auth_middleware_1.verifyJWT, (0, role_middleware_1.authorizeRoles)("admin"), contact_controller_1.deleteContact);
exports.default = router;
