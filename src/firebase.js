import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDTtddHmzHTcZHOpL5O2YybEm3S_rpE0y4",
  authDomain: "todo-share-app-44c47.firebaseapp.com",
  projectId: "todo-share-app-44c47",
  storageBucket: "todo-share-app-44c47.firebasestorage.app",
  messagingSenderId: "646928510885",
  appId: "1:646928510885:web:d30e3f7550bfbd9381824c"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);