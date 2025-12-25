"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.recognizeProduct = exports.recognizeProductFlow = void 0;
const genkit_1 = require("genkit");
const googleai_1 = require("@genkit-ai/googleai");
const zod_1 = require("zod");
const functions = __importStar(require("firebase-functions"));
// Initialize Genkit with Google AI
const ai = (0, genkit_1.genkit)({
    plugins: [(0, googleai_1.googleAI)()],
    model: googleai_1.gemini15Flash,
});
// Define the Flow
exports.recognizeProductFlow = ai.defineFlow({
    name: 'recognizeProduct',
    inputSchema: zod_1.z.object({
        imageBase64: zod_1.z.string(),
    }),
    outputSchema: zod_1.z.object({
        productName: zod_1.z.string(),
        price: zod_1.z.number().nullable(),
        category: zod_1.z.string(),
        confidence: zod_1.z.number(),
    }),
}, async (input) => {
    const prompt = `
    Analyse cette image de produit (contexte: marché marocain).
    Identifie le nom, la catégorie (GROCERIES, DAIRY, VEGETABLES, ELECTRONICS, OTHER) et le prix si visible.
    Retourne un JSON strict.
  `;
    const result = await ai.generate({
        prompt: [
            { text: prompt },
            { media: { url: `data:image/jpeg;base64,${input.imageBase64}` } }
        ]
    });
    const jsonText = result.text().replace(/```json|```/g, '').trim();
    return JSON.parse(jsonText);
});
// Expose as a Callable Cloud Function for the React App
exports.recognizeProduct = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be logged in.');
    }
    return (0, exports.recognizeProductFlow)(data);
});
//# sourceMappingURL=recognizeProduct.js.map