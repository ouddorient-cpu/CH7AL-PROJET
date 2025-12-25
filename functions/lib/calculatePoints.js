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
exports.calculateUserPoints = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const db = admin.firestore();
exports.calculateUserPoints = functions.firestore
    .document('priceRecords/{priceId}')
    .onCreate(async (snapshot, context) => {
    const data = snapshot.data();
    const userId = data.userId;
    if (!userId) {
        console.log('No userId found in price record');
        return null;
    }
    const userRef = db.collection('users').doc(userId);
    try {
        await db.runTransaction(async (transaction) => {
            const userDoc = await transaction.get(userRef);
            // Default data for new users
            let userData = userDoc.exists ? userDoc.data() : { points: 0, contributionCount: 0, badges: [] };
            // Calculate new values
            // +10 points for adding a price
            const newPoints = ((userData === null || userData === void 0 ? void 0 : userData.points) || 0) + 10;
            const newCount = ((userData === null || userData === void 0 ? void 0 : userData.contributionCount) || 0) + 1;
            const currentBadges = (userData === null || userData === void 0 ? void 0 : userData.badges) || [];
            const updates = {
                points: newPoints,
                contributionCount: newCount
            };
            // Badge Logic: Award "Contributeur" badge after 10 contributions
            if (newCount >= 10 && !currentBadges.includes('Contributeur')) {
                updates.badges = admin.firestore.FieldValue.arrayUnion('Contributeur');
            }
            transaction.set(userRef, updates, { merge: true });
        });
        console.log(`Points updated for user ${userId}`);
    }
    catch (error) {
        console.error('Error updating points:', error);
    }
    return null;
});
//# sourceMappingURL=calculatePoints.js.map