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
exports.calculateUserPoints = exports.syncPriceToAlgolia = exports.recognizeProduct = void 0;
const admin = __importStar(require("firebase-admin"));
// Initialize Firebase Admin
admin.initializeApp();
// Export AI Functions
var recognizeProduct_1 = require("./recognizeProduct");
Object.defineProperty(exports, "recognizeProduct", { enumerable: true, get: function () { return recognizeProduct_1.recognizeProduct; } });
// Export Search Functions
var algoliaSync_1 = require("./algoliaSync");
Object.defineProperty(exports, "syncPriceToAlgolia", { enumerable: true, get: function () { return algoliaSync_1.syncPriceToAlgolia; } });
// Export Gamification Functions
var calculatePoints_1 = require("./calculatePoints");
Object.defineProperty(exports, "calculateUserPoints", { enumerable: true, get: function () { return calculatePoints_1.calculateUserPoints; } });
//# sourceMappingURL=index.js.map