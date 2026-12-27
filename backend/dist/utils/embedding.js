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
exports.generateEmbedding = void 0;
require("dotenv/config");
const genai_1 = require("@google/genai");
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
}
// Create one client and reuse it.
const ai = new genai_1.GoogleGenAI({ apiKey });
const generateEmbedding = (text) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (!text.trim()) {
        throw new Error("Text cannot be empty");
    }
    const response = yield ai.models.embedContent({
        model: "gemini-embedding-001",
        contents: text,
    });
    const embedding = (_b = (_a = response.embeddings) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.values;
    if (!embedding) {
        throw new Error("Failed to generate embedding");
    }
    return Array.from(embedding);
});
exports.generateEmbedding = generateEmbedding;
