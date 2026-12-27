"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteContactService = exports.updateContactStatusService = exports.getContactByIdService = exports.getAllContactsService = exports.createContactService = void 0;
const contact_model_1 = require("../models/contact.model");
const ApiError_1 = require("../utils/ApiError");
const sharedUtil_1 = require("../utils/sharedUtil");
const createContactService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const contact = yield contact_model_1.Contact.create(data);
    return contact;
});
exports.createContactService = createContactService;
const getAllContactsService = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (options = {}) {
    const limit = (0, sharedUtil_1.getPaginationLimit)(options.limit);
    const cursor = (0, sharedUtil_1.decodeCursor)(options.cursor);
    const filter = cursor
        ? (0, sharedUtil_1.buildCursorFilter)(cursor)
        : {};
    const contacts = yield contact_model_1.Contact.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1);
    return (0, sharedUtil_1.getPaginationResult)(contacts, limit);
});
exports.getAllContactsService = getAllContactsService;
const getContactByIdService = (contactId) => __awaiter(void 0, void 0, void 0, function* () {
    const contact = yield contact_model_1.Contact.findById(contactId);
    if (!contact) {
        throw new ApiError_1.ApiError(404, "Contact inquiry not found");
    }
    return contact;
});
exports.getContactByIdService = getContactByIdService;
const updateContactStatusService = (contactId, data) => __awaiter(void 0, void 0, void 0, function* () {
    const contact = yield contact_model_1.Contact.findByIdAndUpdate(contactId, { status: data.status }, {
        new: true,
        runValidators: true,
    });
    if (!contact) {
        throw new ApiError_1.ApiError(404, "Contact inquiry not found");
    }
    return contact;
});
exports.updateContactStatusService = updateContactStatusService;
const deleteContactService = (contactId) => __awaiter(void 0, void 0, void 0, function* () {
    const contact = yield contact_model_1.Contact.findByIdAndDelete(contactId);
    if (!contact) {
        throw new ApiError_1.ApiError(404, "Contact inquiry not found");
    }
    return contact;
});
exports.deleteContactService = deleteContactService;
