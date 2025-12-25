import * as functions from 'firebase-functions';
import algoliasearch from 'algoliasearch';

// Initialize Algolia
// Note: Set these via: firebase functions:config:set algolia.app_id="YOUR_ID" algolia.api_key="YOUR_KEY"
const ALGOLIA_ID = functions.config().algolia.app_id;
const ALGOLIA_ADMIN_KEY = functions.config().algolia.api_key;

const client = algoliasearch(ALGOLIA_ID, ALGOLIA_ADMIN_KEY);
const index = client.initIndex('products');

export const syncPriceToAlgolia = functions.firestore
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