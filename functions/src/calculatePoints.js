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
exports.calculateUserPoints = void 0;
var functions = require("firebase-functions");
var admin = require("firebase-admin");
var db = admin.firestore();
exports.calculateUserPoints = functions.firestore
    .document('priceRecords/{priceId}')
    .onCreate(function (snapshot, context) { return __awaiter(void 0, void 0, void 0, function () {
    var data, userId, userRef, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                data = snapshot.data();
                userId = data.userId;
                if (!userId) {
                    console.log('No userId found in price record');
                    return [2 /*return*/, null];
                }
                userRef = db.collection('users').doc(userId);
                _a.label = 1;
            case 1:
                _a.trys.push([1, 3, , 4]);
                return [4 /*yield*/, db.runTransaction(function (transaction) { return __awaiter(void 0, void 0, void 0, function () {
                        var userDoc, userData, newPoints, newCount, currentBadges, updates;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, transaction.get(userRef)];
                                case 1:
                                    userDoc = _a.sent();
                                    userData = userDoc.exists ? userDoc.data() : { points: 0, contributionCount: 0, badges: [] };
                                    newPoints = ((userData === null || userData === void 0 ? void 0 : userData.points) || 0) + 10;
                                    newCount = ((userData === null || userData === void 0 ? void 0 : userData.contributionCount) || 0) + 1;
                                    currentBadges = (userData === null || userData === void 0 ? void 0 : userData.badges) || [];
                                    updates = {
                                        points: newPoints,
                                        contributionCount: newCount
                                    };
                                    // Badge Logic: Award "Contributeur" badge after 10 contributions
                                    if (newCount >= 10 && !currentBadges.includes('Contributeur')) {
                                        updates.badges = admin.firestore.FieldValue.arrayUnion('Contributeur');
                                    }
                                    transaction.set(userRef, updates, { merge: true });
                                    return [2 /*return*/];
                            }
                        });
                    }); })];
            case 2:
                _a.sent();
                console.log("Points updated for user ".concat(userId));
                return [3 /*break*/, 4];
            case 3:
                error_1 = _a.sent();
                console.error('Error updating points:', error_1);
                return [3 /*break*/, 4];
            case 4: return [2 /*return*/, null];
        }
    });
}); });
