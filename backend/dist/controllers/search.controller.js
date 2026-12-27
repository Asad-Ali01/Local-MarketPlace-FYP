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
exports.getGigsWithCursor = exports.searchServices = void 0;
const search_service_1 = require("../services/search.service");
const ApiRespose_1 = require("../utils/ApiRespose");
const asynHandler_1 = require("../utils/asynHandler");
const searchServices = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const q = req.query.q;
    console.log("Query is: ", q, " type of q is: ", typeof (q));
    const suggestions = yield (0, search_service_1.searchServicesService)(q);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, suggestions, "Sub Categories fetched successfully."));
}));
exports.searchServices = searchServices;
const getGigsWithCursor = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const limit = Number(req.query.limit) || 20;
    const cursor = req.query.cursor ? JSON.parse(String(req.query.cursor)) : undefined;
    const result = yield (0, search_service_1.getGigsWithCursorService)({
        limit,
        cursor
    });
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {
        gigs: result.gigs,
        pagination: {
            hasMore: result.hasMore,
            nextCursor: result.nextCursor
        }
    }));
}));
exports.getGigsWithCursor = getGigsWithCursor;
