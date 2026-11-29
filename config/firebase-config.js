import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  initializeAuth,
  inMemoryPersistence,
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import { firebaseConfig, initializeWeddingAppCheck } from "./firebase-app.js";

const app = initializeApp(firebaseConfig);
await initializeWeddingAppCheck(app);

export const auth = initializeAuth(app, { persistence: inMemoryPersistence });
export const db = getFirestore(app);
