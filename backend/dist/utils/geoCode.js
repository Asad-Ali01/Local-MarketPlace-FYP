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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.geocodeAddress = geocodeAddress;
const axios_1 = __importDefault(require("axios"));
const ApiError_1 = require("./ApiError");
function geocodeAddress(address) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const response = yield axios_1.default.get(`https://nominatim.openstreetmap.org/search`, {
                params: {
                    format: "json",
                    q: address
                },
                headers: {
                    "User-Agent": "Local Market Place (asadllc255@gmail.com)"
                }
            });
            const data = response.data;
            console.log("Here is data: ", data);
            if (!data.length) {
                throw new ApiError_1.ApiError(400, "Address not found");
            }
            return {
                latitude: Number(data[0].lat),
                longitude: Number(data[0].lon)
            };
        }
        catch (error) {
            throw new ApiError_1.ApiError(500, "Failed to geocode address");
        }
    });
}
