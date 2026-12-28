import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';
export * from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
export * from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js';

const app = initializeApp({
  apiKey: "AIzaSyCPn4Jb6oJYJb9uSM66mvQfE6idyqpdpY8",
  authDomain: "stock-pro-ims.firebaseapp.com",
  projectId: "stock-pro-ims",
  storageBucket: "stock-pro-ims.firebasestorage.app",
  messagingSenderId: "284389822261",
  appId: "1:284389822261:web:85b259e47fa08e169f467c"
});
export const auth = getAuth(app);
export const db = getFirestore(app);
