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
exports.searchLocations = searchLocations;
const axios_1 = __importDefault(require("axios"));
const ApiError_1 = require("./ApiError");
function searchLocations(query) {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("Location");
        // 1. Call Nominatim API
        const response = yield axios_1.default.get("https://nominatim.openstreetmap.org/search", {
            params: {
                q: query,
                format: "jsonv2",
                limit: 5,
                countrycodes: "pk",
                addressdetails: 1,
                "accept-language": "en"
            },
            headers: {
                "User-Agent": "Local Marketplace (asadllc255@gmail.com)"
            }
        });
        const data = response.data;
        console.log("Data: ", data);
        // 2. No locations found
        if (!data.length) {
            throw new ApiError_1.ApiError(404, "No locations found");
        }
        // 3. Convert Nominatim response into your own format
        return data.map((place) => ({
            id: place.place_id,
            displayName: place.display_name,
            city: place.address.city,
            latitude: Number(place.lat),
            longitude: Number(place.lon),
        }));
    });
}
