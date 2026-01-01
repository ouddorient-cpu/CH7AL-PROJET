
'use server';

import { z } from 'zod';
import { adminDb } from '@/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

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
    await adminDb.runTransaction(async (transaction) => {
      // Chercher ou créer par nom
      const productDocId = productName.trim().toLowerCase().replace(/\s+/g, '-');
      const productRef = adminDb.collection('products').doc(productDocId);
      const productSnap = await transaction.get(productRef);

      const storeRef = adminDb.collection('stores').doc(storeName.trim());
      const storeSnap = await transaction.get(storeRef);
      const userRef = adminDb.collection('users').doc(userId);
      const userSnap = await transaction.get(userRef);

      if (!storeSnap.exists) {
        transaction.set(storeRef, {
          name: storeName.trim(),
          address: address || null,
          city: city || null,
          neighborhood: neighborhood || null,
          latitude: latitude || null,
          longitude: longitude || null,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp(),
          addedBy: userId,
        });
      }

      const productData: any = {
          name: productName.trim(),
          brand: brand || '',
          category: category || '',
          updatedAt: FieldValue.serverTimestamp(),
          uploadedBy: userId,
      };

      if (!productSnap.exists) {
        productData.createdAt = FieldValue.serverTimestamp();
        if(imageUrl) productData.imageUrl = imageUrl;
        transaction.set(productRef, productData);
      } else {
        const updateData: any = { updatedAt: FieldValue.serverTimestamp() };
        if (imageUrl && !productSnap.data()?.imageUrl) {
            updateData.imageUrl = imageUrl;
        }
        transaction.update(productRef, updateData);
      }

      const priceRef = adminDb.collection('prices').doc();
      transaction.set(priceRef, {
        productId: productRef.id,
        storeId: storeRef.id,
        userId: userId,
        price: price,
        createdAt: FieldValue.serverTimestamp(),
        verified: false,
        upvotes: [],
        downvotes: [],
        voteScore: 0,
      });


      if (!userSnap.exists) {
        // Create the user document if it doesn't exist
        transaction.set(userRef, {
          points: 10,
          contributions: 1,
          createdAt: FieldValue.serverTimestamp(),
        });
      } else {
        // Update existing user document
        transaction.update(userRef, {
          points: FieldValue.increment(10),
          contributions: FieldValue.increment(1),
        });
      }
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
