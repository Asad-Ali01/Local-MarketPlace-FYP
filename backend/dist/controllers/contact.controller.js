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
exports.deleteContact = exports.updateContactStatus = exports.getContactById = exports.getAllContacts = exports.createContact = void 0;
const asynHandler_1 = require("../utils/asynHandler");
const contact_services_1 = require("../services/contact.services");
const ApiRespose_1 = require("../utils/ApiRespose");
exports.createContact = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const contact = yield (0, contact_services_1.createContactService)(req.body);
    res.status(201).json(new ApiRespose_1.ApiResponse(201, contact, "Your inquiry has been submitted successfully"));
}));
exports.getAllContacts = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { limit, cursor } = req.query;
    const result = yield (0, contact_services_1.getAllContactsService)({
        limit: limit ? Number(limit) : undefined,
        cursor: cursor,
    });
    res.status(200).json(new ApiRespose_1.ApiResponse(200, result, "Contact inquiries fetched successfully"));
}));
exports.getContactById = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { contactId } = req.params;
    const contact = yield (0, contact_services_1.getContactByIdService)(contactId);
    res.status(200).json(new ApiRespose_1.ApiResponse(200, contact, "Contact inquiry fetched successfully"));
}));
exports.updateContactStatus = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { contactId } = req.params;
    const contact = yield (0, contact_services_1.updateContactStatusService)(contactId, req.body);
    res.status(200).json(new ApiRespose_1.ApiResponse(200, contact, "Contact status updated successfully"));
}));
exports.deleteContact = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { contactId } = req.params;
    yield (0, contact_services_1.deleteContactService)(contactId);
    res.status(200).json(new ApiRespose_1.ApiResponse(200, null, "Contact inquiry deleted successfully"));
}));
