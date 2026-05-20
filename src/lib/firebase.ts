import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

export const firebaseConfig = {
  apiKey: "AIzaSyCEQnbDQjs9mbhSnJ0YdA1O_gVBAtzojr4",
  authDomain: "escalanamap.firebaseapp.com",
  projectId: "escalanamap",
  storageBucket: "escalanamap.firebasestorage.app",
  messagingSenderId: "734176518502",
  appId: "1:734176518502:web:597753ebadc4a65981e8a7"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
