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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.syncPriceToAlgolia = void 0;
const functions = __importStar(require("firebase-functions"));
const algoliasearch_1 = __importDefault(require("algoliasearch"));
// Initialize Algolia
// Note: Set these via: firebase functions:config:set algolia.app_id="YOUR_ID" algolia.api_key="YOUR_KEY"
const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;
const client = (0, algoliasearch_1.default)(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);
const index = client.initIndex('products');
exports.syncPriceToAlgolia = functions.firestore
    .document('priceRecords/{priceId}')
    .onCreate(async (snapshot, context) => {
    const data = snapshot.data();
    const objectID = snapshot.id;
    // Prepare object for Algolia
    const record = {
        objectID,
        name: data.productName,
        category: data.category,
        shop: data.shop,
        price: data.price,
        _geoloc: {
            lat: data.location.lat,
            lng: data.location.lng
        },
        timestamp: data.timestamp ? data.timestamp.toMillis() : Date.now()
    };
    // Save to Algolia
    await index.saveObject(record);
    console.log(`Synced price ${objectID} to Algolia`);
});
//# sourceMappingURL=algoliaSync.js.map