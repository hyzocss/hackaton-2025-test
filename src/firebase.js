import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyBm1ZhkYz0PXZ1nM5qdkaI0nuAQ5xerzMA",
  authDomain: "hackaton-db867.firebaseapp.com",
  databaseURL: "https://hackaton-db867-default-rtdb.firebaseio.com",
  projectId: "hackaton-db867",
  storageBucket: "hackaton-db867.firebasestorage.app",
  messagingSenderId: "1066146431034",
  appId: "1:1066146431034:web:b034bda19095831aabb503",
  measurementId: "G-YHQLS8XZXD"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);