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
exports.getGigNamesByProviderId = exports.getLocationSuggestions = exports.getGigDetailsByGigId = exports.deleteGig = exports.getAllMyGigs = exports.getAllGigsByCategory = exports.providerDashBoardStats = exports.getGigsDetails = exports.updateGig = exports.createGig = void 0;
const gig_services_1 = require("../services/gig.services");
const ApiError_1 = require("../utils/ApiError");
const ApiRespose_1 = require("../utils/ApiRespose");
const asynHandler_1 = require("../utils/asynHandler");
const searchLocation_1 = require("../utils/searchLocation");
const createGig = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const files = req.files;
    const userId = req.user._id;
    console.log("Here is data: ", req.body);
    const { gig } = yield (0, gig_services_1.createGigService)(req.body, files.images, files.avatar, userId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, gig, "Gig created successfully"));
}));
exports.createGig = createGig;
const updateGig = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const providerId = req.params.providerId;
    const userId = req.user._id;
    const { gig } = yield (0, gig_services_1.gigUpdateService)(req.body, req.files, providerId, userId);
    if (gig) {
        return res.status(200).json(new ApiRespose_1.ApiResponse(200, gig, "Gig updated successfully"));
    }
}));
exports.updateGig = updateGig;
const getGigsDetails = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user._id;
    const { totalGigs, hasGigs, gigs } = yield (0, gig_services_1.getProviderGigInfoService)(userId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, { totalGigs, hasGigs, gigs }, "Gig details fetched successfully"));
}));
exports.getGigsDetails = getGigsDetails;
const providerDashBoardStats = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const providerId = req.params.providerId;
    if (!providerId) {
        throw new ApiError_1.ApiError(400, "ProviderId is missing !. Need providerId to fetched dashboard stats");
    }
    const { totalGigs, activeOrders, completedOrders, totalEarnings, averageRating, unreadMessages } = yield (0, gig_services_1.providerDashboardStatsService)(providerId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {
        totalGigs,
        activeOrders,
        completedOrders,
        totalEarnings,
        averageRating,
        unreadMessages
    }, "Provider dashboard stats fetched successfully"));
}));
exports.providerDashBoardStats = providerDashBoardStats;
const getAllGigsByCategory = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { slug } = req.params;
    if (!slug || typeof (slug) !== "string") {
        throw new ApiError_1.ApiError(400, "Category Id is required");
    }
    const { gigs } = yield (0, gig_services_1.getAllGigsByCategoryService)(slug);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, gigs, "All gigs fetched successfully"));
}));
exports.getAllGigsByCategory = getAllGigsByCategory;
const getAllMyGigs = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const providerId = req.params.providerId;
    if (!providerId) {
        throw new ApiError_1.ApiError(400, "Provider Id is required");
    }
    const { gigs } = yield (0, gig_services_1.getAllMyGigService)(providerId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, gigs, "Gigs fetched successfully"));
}));
exports.getAllMyGigs = getAllMyGigs;
const deleteGig = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const gigId = req.params.gigId;
    console.log("Here is gidID: ", gigId);
    if (!gigId) {
        throw new ApiError_1.ApiError(400, "Gig id is missing");
    }
    yield (0, gig_services_1.deleteGigService)(gigId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "Gig deleted successfully"));
}));
exports.deleteGig = deleteGig;
const getGigDetailsByGigId = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const gigId = req.params.gigId;
    if (!gigId) {
        throw new ApiError_1.ApiError(400, "Gig id is required");
    }
    const { gig } = yield (0, gig_services_1.getGigDetailsByGigIdService)(gigId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, gig, "Gig details fetched successfully"));
}));
exports.getGigDetailsByGigId = getGigDetailsByGigId;
const getLocationSuggestions = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const query = req.query.q;
    console.log("Query: ", query);
    const locations = yield (0, searchLocation_1.searchLocations)(query);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, locations, "Locations fetched successfully"));
}));
exports.getLocationSuggestions = getLocationSuggestions;
const getGigNamesByProviderId = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const providerId = req.user._id.toString();
    const response = yield (0, gig_services_1.getGigNamesByProviderIdService)(providerId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, response, "Gig Names fetched successfully"));
}));
exports.getGigNamesByProviderId = getGigNamesByProviderId;
