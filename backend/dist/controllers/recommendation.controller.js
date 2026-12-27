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
exports.getGigRecommendationsController = exports.getJobRecommendationsController = void 0;
const asynHandler_1 = require("../utils/asynHandler");
const recommendation_services_1 = require("../services/recommendation.services");
const ApiRespose_1 = require("../utils/ApiRespose");
// Client: Get recommended Gigs for a Job
exports.getJobRecommendationsController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { jobId } = req.params;
    const clientId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const recommendations = yield (0, recommendation_services_1.getJobRecommendationsService)(jobId, clientId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, recommendations, "Job recommendations fetched successfully"));
}));
// Provider: Get recommended Jobs for a Gig
exports.getGigRecommendationsController = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { gigId } = req.params;
    const providerId = (_a = req.user) === null || _a === void 0 ? void 0 : _a._id;
    const recommendations = yield (0, recommendation_services_1.getGigRecommendationsService)(gigId, providerId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, recommendations, "Gig recommendations fetched successfully"));
}));
