import { Contact, ContactStatus, IContact } from "../models/contact.model";
import { ApiError } from "../utils/ApiError";
import { buildCursorFilter, decodeCursor, getPaginationLimit, getPaginationResult } from "../utils/sharedUtil";


interface CreateContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface UpdateContactStatusInput {
  status: ContactStatus;
}

export const createContactService = async (data: CreateContactInput) => {
  const contact = await Contact.create(data);

  return contact;
};



interface ContactPaginationOptions {
  limit?: number;
  cursor?: string;
}

export const getAllContactsService = async (
  options: ContactPaginationOptions = {}
) => {
  const limit = getPaginationLimit(options.limit);

  const cursor = decodeCursor(options.cursor);

  const filter = cursor
    ? buildCursorFilter(cursor)
    : {};

  const contacts = await Contact.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1);

  return getPaginationResult<IContact>(contacts, limit);
};


export const getContactByIdService = async (contactId: string) => {
  const contact = await Contact.findById(contactId);

  if (!contact) {
    throw new ApiError(404, "Contact inquiry not found");
  }

  return contact;
};

export const updateContactStatusService = async (
  contactId: string,
  data: UpdateContactStatusInput
) => {
  
  const contact = await Contact.findByIdAndUpdate(
    contactId,
    { status: data.status },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!contact) {
    throw new ApiError(404, "Contact inquiry not found");
  }

  return contact;
};

export const deleteContactService = async (contactId: string) => {
  const contact = await Contact.findByIdAndDelete(contactId);

  if (!contact) {
    throw new ApiError(404, "Contact inquiry not found");
  }

  return contact;
};
