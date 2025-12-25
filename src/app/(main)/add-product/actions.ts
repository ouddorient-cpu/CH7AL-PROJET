
'use server';

import {
    doc,
    runTransaction,
    collection,
    serverTimestamp,
    increment,
    getFirestore
} from 'firebase/firestore';
import { z } from 'zod';
import { initializeApp, getApps } from 'firebase/app';

// Configuration Firebase
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialiser Firebase une seule fois
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

// Schéma de validation pour les données du formulaire
const PriceSchema = z.object({
  userId: z.string().min(1),
  productName: z.string().min(1, 'Le nom du produit est requis.'),
  price: z.number().positive('Le prix doit être un nombre positif.'),
  storeName: z.string().min(1, 'Le nom du magasin est requis.'),
  address: z.string().optional(),
  city: z.string().optional(),
  neighborhood: z.string().optional(),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  brand: z.string().optional(),
  category: z.string().optional(),
  imageUrl: z.union([z.string().url(), z.string().length(0), z.undefined(), z.null()]).optional(),
});

type PriceInput = z.infer<typeof PriceSchema>;

// Fonction principale pour ajouter un prix en utilisant le SDK CLIENT
export async function addPrice(
  data: PriceInput
): Promise<{ status: 'success' | 'error'; message: string }> {

  const validatedFields = PriceSchema.safeParse(data);
  if (!validatedFields.success) {
    return { status: 'error', message: 'Données invalides.' };
  }
  
  const {
    userId,
    productName,
    price,
    storeName,
    address,
    city,
    neighborhood,
    latitude,
    longitude,
    brand,
    category,
    imageUrl,
  } = validatedFields.data;

  try {
    await runTransaction(db, async (transaction) => {
      const productsCollection = collection(db, 'products');
      const storesCollection = collection(db, 'stores');
      const pricesCollection = collection(db, 'prices');
      const usersCollection = collection(db, 'users');

      // Chercher ou créer par nom
      const productDocId = productName.trim().toLowerCase().replace(/\s+/g, '-');
      const productRef = doc(productsCollection, productDocId);
      const productSnap = await transaction.get(productRef);
      

      const storeRef = doc(storesCollection, storeName.trim());
      const storeSnap = await transaction.get(storeRef);
      
      if (!storeSnap.exists()) {
        transaction.set(storeRef, {
          name: storeName.trim(),
          address: address || null,
          city: city || null,
          neighborhood: neighborhood || null,
          latitude: latitude || null,
          longitude: longitude || null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          addedBy: userId,
        });
      }
      
      const productData: any = {
          name: productName.trim(),
          brand: brand || '',
          category: category || '',
          updatedAt: serverTimestamp(),
          uploadedBy: userId,
      };

      if (!productSnap.exists()) {
        productData.createdAt = serverTimestamp();
        if(imageUrl) productData.imageUrl = imageUrl;
        transaction.set(productRef, productData);
      } else {
        const updateData: any = { updatedAt: serverTimestamp() };
        if (imageUrl && !productSnap.data()?.imageUrl) {
            updateData.imageUrl = imageUrl;
        }
        transaction.update(productRef, updateData);
      }

      const priceRef = doc(pricesCollection);
      transaction.set(priceRef, {
        productId: productRef.id,
        storeId: storeRef.id,
        userId: userId,
        price: price,
        createdAt: serverTimestamp(),
        verified: false,
        upvotes: [],
        downvotes: [],
        voteScore: 0,
      });

      const userRef = doc(usersCollection, userId);
      transaction.update(userRef, {
        points: increment(10),
        contributions: increment(1),
      });
    });

    return { status: 'success', message: 'Prix ajouté avec succès !' };

  } catch (error: any) {
    console.error("🔥 Erreur Firestore dans l'action addPrice:", error);

    // Déterminer le message d'erreur approprié
    let errorMessage = "Une erreur inconnue est survenue lors de l'ajout du prix.";

    if (error.code === 'permission-denied') {
        errorMessage = "Permission refusée par les règles de sécurité Firestore. Vérifiez vos règles de sécurité.";
    } else if (error.message) {
        errorMessage = error.message;
    }

    return { status: 'error', message: errorMessage };
  }
}
