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
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
exports.__esModule = true;
exports.recognizeProduct = exports.recognizeProductFlow = void 0;
var genkit_1 = require("genkit");
var googleai_1 = require("@genkit-ai/googleai");
var zod_1 = require("zod");
var functions = require("firebase-functions");
// Initialize Genkit with Google AI
var ai = (0, genkit_1.genkit)({
    plugins: [(0, googleai_1.googleAI)()],
    model: googleai_1.gemini15Flash
});
// Define the Flow
exports.recognizeProductFlow = ai.defineFlow({
    name: 'recognizeProduct',
    inputSchema: zod_1.z.object({
        imageBase64: zod_1.z.string()
    }),
    outputSchema: zod_1.z.object({
        productName: zod_1.z.string(),
        price: zod_1.z.number().nullable(),
        category: zod_1.z.string(),
        confidence: zod_1.z.number()
    })
}, function (input) { return __awaiter(void 0, void 0, void 0, function () {
    var prompt, result, jsonText;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                prompt = "\n    Analyse cette image de produit (contexte: march\u00E9 marocain).\n    Identifie le nom, la cat\u00E9gorie (GROCERIES, DAIRY, VEGETABLES, ELECTRONICS, OTHER) et le prix si visible.\n    Retourne un JSON strict.\n  ";
                return [4 /*yield*/, ai.generate({
                        prompt: [
                            { text: prompt },
                            { media: { url: "data:image/jpeg;base64,".concat(input.imageBase64) } }
                        ]
                    })];
            case 1:
                result = _a.sent();
                jsonText = result.text().replace(/```json|```/g, '').trim();
                return [2 /*return*/, JSON.parse(jsonText)];
        }
    });
}); });
// Expose as a Callable Cloud Function for the React App
exports.recognizeProduct = functions.https.onCall(function (data, context) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        if (!context.auth) {
            throw new functions.https.HttpsError('unauthenticated', 'User must be logged in.');
        }
        return [2 /*return*/, (0, exports.recognizeProductFlow)(data)];
    });
}); });
