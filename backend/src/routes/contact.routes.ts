
import { Router } from "express";
import { createContact, deleteContact, getAllContacts, getContactById, updateContactStatus } from "../controllers/contact.controller";
import { verifyJWT } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";
import validateRequest from "../utils/validateRequest";
import { createContactSchema } from "../schema/contact.schema";


const router = Router();

// Public route
router.post("/",  validateRequest(createContactSchema),createContact);

// Admin routes
router.get(
  "/",
  verifyJWT,
  authorizeRoles("admin"),

  getAllContacts
);

router.get(
  "/:contactId",
  verifyJWT,
  authorizeRoles("admin"),
  getContactById
);

router.patch(
  "/:contactId/status",
  verifyJWT,
  authorizeRoles("admin"),
  updateContactStatus
);

router.delete(
  "/:contactId",
  verifyJWT,
  authorizeRoles("admin"),
 deleteContact
);

export default router;
