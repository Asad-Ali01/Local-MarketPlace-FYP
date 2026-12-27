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
exports.generateOrderNumber = void 0;
const Counter_model_1 = require("../models/Counter.model");
const generateOrderNumber = () => __awaiter(void 0, void 0, void 0, function* () {
    const year = new Date().getFullYear();
    const counter = yield Counter_model_1.Counter.findOneAndUpdate({ name: `order-${year}` }, {
        $inc: { sequence: 1 },
    }, {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
    });
    const sequence = String(counter.sequence).padStart(6, "0");
    return `HH-${year}-${sequence}`;
});
exports.generateOrderNumber = generateOrderNumber;
