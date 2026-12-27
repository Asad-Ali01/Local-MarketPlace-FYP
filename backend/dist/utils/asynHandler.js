"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asyncHandler = void 0;
const asyncHandler = (responseHandler) => {
    return (req, res, next) => {
        responseHandler(req, res, next).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
