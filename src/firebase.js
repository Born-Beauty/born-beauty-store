import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDVsVt-6N8KO7VZbq7NpFWNAOeSeKhPvbc",
  authDomain: "born-beauty-8ae36.firebaseapp.com",
  projectId: "born-beauty-8ae36",
  storageBucket: "born-beauty-8ae36.firebasestorage.app",
  messagingSenderId: "694903034100",
  appId: "1:694903034100:web:dec1fc62a15f586ebe8ea1"
};

const app = initializeApp(firebaseConfig);
// Yahan 'export' likhna zaroori hai taaki App.js ise use kar sake
export const db = getFirestore(app);