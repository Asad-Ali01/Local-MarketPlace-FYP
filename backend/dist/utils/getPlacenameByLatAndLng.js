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
exports.getPlaceName = getPlaceName;
function getPlaceName(lat, lon) {
    return __awaiter(this, void 0, void 0, function* () {
        const response = yield fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`, {
            headers: {
                "User-Agent": `LocalMarketplace/1.0 (${process.env.EMAIL})`,
                Accept: "application/json",
            },
        });
        const data = yield response.json();
        const fullAddress = data.display_name;
        const city = data.address.county;
        console.log("S", data);
        if (!response.ok) {
            throw new Error(yield response.text());
        }
        return { fullAddress, city };
    });
}
