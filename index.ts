import * as admin from 'firebase-admin';

// Initialize Firebase Admin
admin.initializeApp();

// Export AI Functions
export { recognizeProduct } from './ai/recognizeProduct';

// Export Search Functions
export { syncPriceToAlgolia } from './search/algoliaSync';

// Export Gamification Functions
export { calculateUserPoints } from './gamification/calculatePoints';