"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeRoles = void 0;
const ApiError_1 = require("../utils/ApiError");
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new ApiError_1.ApiError(403, "Access denied");
        }
        next();
    };
};
exports.authorizeRoles = authorizeRoles;
