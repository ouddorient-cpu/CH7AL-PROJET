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
exports.__esModule = true;
exports.calculateUserPoints = exports.syncPriceToAlgolia = exports.recognizeProduct = void 0;
var admin = require("firebase-admin");
// Initialize Firebase Admin
admin.initializeApp();
// Export AI Functions
var recognizeProduct_1 = require("./recognizeProduct");
__createBinding(exports, recognizeProduct_1, "recognizeProduct");
// Export Search Functions
var algoliaSync_1 = require("./algoliaSync");
__createBinding(exports, algoliaSync_1, "syncPriceToAlgolia");
// Export Gamification Functions
var calculatePoints_1 = require("./calculatePoints");
__createBinding(exports, calculatePoints_1, "calculateUserPoints");
