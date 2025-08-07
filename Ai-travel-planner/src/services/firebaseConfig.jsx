// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import {getFirebase} from "firebase/firestore"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC1217SwpyQtkImYUEXj_Zdiggwv5uuET0",
  authDomain: "ai-travel-483fb.firebaseapp.com",
  projectId: "ai-travel-483fb",
  storageBucket: "ai-travel-483fb.firebasestorage.app",
  messagingSenderId: "933526036891",
  appId: "1:933526036891:web:6d7bc05597eb2a1faf413e",
  measurementId: "G-GRM9LL49FY"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db=getFirestore(app)
// const analytics = getAnalytics(app);