import { useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';

export function useProductRecognition() {
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [error, setError] = useState(null);

  const analyzeImage = async (base64Image) => {
    setIsRecognizing(true);
    setError(null);
    
    try {
      // Ensure we send just the base64 data, stripping the header if present
      const cleanBase64 = base64Image.includes(',') 
        ? base64Image.split(',')[1] 
        : base64Image;

      const recognizeFn = httpsCallable(functions, 'recognizeProduct');
      const response = await recognizeFn({ imageBase64: cleanBase64 });
      
      return response.data;
    } catch (err) {
      console.error("AI Recognition Error:", err);
      setError(err.message || "Failed to recognize product");
      return null;
    } finally {
      setIsRecognizing(false);
    }
  };

  return { analyzeImage, isRecognizing, error };
}