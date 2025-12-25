import { genkit } from '@genkit-ai/core';
import { googleAI, gemini15Flash } from '@genkit-ai/googleai';
import { z } from 'zod';
import * as functions from 'firebase-functions';

// Initialize Genkit with Google AI
const ai = genkit({
  plugins: [googleAI()],
  model: gemini15Flash,
});

// Define the Flow
export const recognizeProductFlow = ai.defineFlow({
  name: 'recognizeProduct',
  inputSchema: z.object({
    imageBase64: z.string(),
  }),
  outputSchema: z.object({
    productName: z.string(),
    price: z.number().nullable(),
    category: z.string(),
    confidence: z.number(),
  }),
}, async (input: { imageBase64: string }) => {
  const prompt = `
    Analyse cette image de produit (contexte: marché marocain).
    Identifie le nom, la catégorie (GROCERIES, DAIRY, VEGETABLES, ELECTRONICS, OTHER) et le prix si visible.
    Retourne un JSON strict.
  `;

  const result = await ai.generate({
    prompt: [
      { text: prompt },
      { media: { url: `data:image/jpeg;base64,${input.imageBase64}` } }
    ]
  });

  const jsonText = result.text().replace(/```json|```/g, '').trim();
  return JSON.parse(jsonText);
});

// Expose as a Callable Cloud Function for the React App
export const recognizeProduct = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be logged in.');
  }
  return recognizeProductFlow(data);
});