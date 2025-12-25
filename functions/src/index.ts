import * as admin from 'firebase-admin';

// Initialize Firebase Admin
admin.initializeApp();

// Export AI Functions
export { recognizeProduct } from './recognizeProduct';

// Export Search Functions
export { syncPriceToAlgolia } from './algoliaSync';

// Export Gamification Functions
export { calculateUserPoints } from './calculatePoints';