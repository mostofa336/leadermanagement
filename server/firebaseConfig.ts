export const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || "AIzaSyCoB3874mg-sbEkGmj-DdYwpApS3y6mako",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "leader-management-728eb.firebaseapp.com",
  databaseURL: process.env.VITE_FIREBASE_DATABASE_URL || "https://leader-management-728eb-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "leader-management-728eb",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "leader-management-728eb.firebasestorage.app",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "565769766774",
  appId: process.env.VITE_FIREBASE_APP_ID || "1:565769766774:web:d0e6d23d3b1fd5c9929c57",
};
