import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

export const calculateUserPoints = functions.firestore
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
        const newPoints = (userData?.points || 0) + 10;
        const newCount = (userData?.contributionCount || 0) + 1;
        const currentBadges = userData?.badges || [];

        const updates: any = {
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
    } catch (error) {
      console.error('Error updating points:', error);
    }
    return null;
  });