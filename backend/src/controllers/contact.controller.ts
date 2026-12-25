import { Request, Response } from "express";
import { asyncHandler } from "../utils/asynHandler";
import { createContactService, deleteContactService, getAllContactsService, getContactByIdService, updateContactStatusService } from "../services/contact.services";
import { ApiResponse } from "../utils/ApiRespose";

export const createContact = asyncHandler(
  async (req: Request, res: Response) => {
    const contact = await createContactService(req.body);

    res.status(201).json(
      new ApiResponse(201, contact, "Your inquiry has been submitted successfully")
    );
  }
);

export const getAllContacts = asyncHandler(
  async (req: Request, res: Response) => {
    const { limit, cursor } = req.query;

    const result = await getAllContactsService({
      limit: limit ? Number(limit) : undefined,
      cursor: cursor as string | undefined,
    });

    res.status(200).json(
      new ApiResponse(200, result, "Contact inquiries fetched successfully")
    );
  }
);

export const getContactById = asyncHandler(
  async (req: Request<{contactId:string;}>, res: Response) => {
    const { contactId } = req.params;

    const contact = await getContactByIdService(contactId);

    res.status(200).json(
      new ApiResponse(200, contact, "Contact inquiry fetched successfully")
    );
  }
);

export const updateContactStatus = asyncHandler(
  async (req: Request<{contactId:string;}>, res: Response) => {
    const { contactId } = req.params;

    const contact = await updateContactStatusService(
      contactId,
      req.body
    );

    res.status(200).json(
      new ApiResponse(200, contact, "Contact status updated successfully")
    );
  }
);

export const deleteContact = asyncHandler(
  async (req: Request<{contactId:string;}>, res: Response) => {
    const { contactId } = req.params;

    await deleteContactService(contactId);

    res.status(200).json(
      new ApiResponse(200, null, "Contact inquiry deleted successfully")
    );
  }
);
