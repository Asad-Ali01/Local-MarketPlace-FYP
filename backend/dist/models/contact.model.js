"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Contact = exports.ContactStatus = void 0;
const mongoose_1 = require("mongoose");
var ContactStatus;
(function (ContactStatus) {
    ContactStatus["PENDING"] = "PENDING";
    ContactStatus["IN_PROGRESS"] = "IN_PROGRESS";
    ContactStatus["RESOLVED"] = "RESOLVED";
})(ContactStatus || (exports.ContactStatus = ContactStatus = {}));
const contactSchema = new mongoose_1.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
        minlength: 2,
        maxlength: 100,
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        trim: true,
        lowercase: true,
        maxlength: 254,
    },
    subject: {
        type: String,
        required: [true, "Subject is required"],
        trim: true,
        minlength: 3,
        maxlength: 150,
    },
    message: {
        type: String,
        required: [true, "Message is required"],
        trim: true,
        minlength: 10,
        maxlength: 3000,
    },
    status: {
        type: String,
        enum: Object.values(ContactStatus),
        default: ContactStatus.PENDING,
    },
}, {
    timestamps: true,
});
contactSchema.index({ createdAt: -1, _id: -1 });
exports.Contact = (0, mongoose_1.model)("Contact", contactSchema);
