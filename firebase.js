// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAJuQu1zUjvst6GevnVUAJe17ew7PhxODs",
  authDomain: "hanouti-6ce26.firebaseapp.com",
  projectId: "hanouti-6ce26",
  storageBucket: "hanouti-6ce26.firebasestorage.app",
  messagingSenderId: "252246765953",
  appId: "1:252246765953:web:726dc032c6eeba126bb880"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const functions = getFunctions(app);
export const storage = getStorage(app);