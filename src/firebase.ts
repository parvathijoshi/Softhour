import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, setPersistence } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

// Firebase web configuration is public client configuration (as with every
// Firebase web app); access is controlled by Firebase Auth and Firestore rules.
const firebaseConfig = {
  apiKey: 'AIzaSyAxnnzNlN9ikiRgEggvHQJqlDz4J3XNArg',
  authDomain: 'softhour.firebaseapp.com',
  projectId: 'softhour',
  storageBucket: 'softhour.firebasestorage.app',
  messagingSenderId: '264157061885',
  appId: '1:264157061885:web:7974a8a4ff8b1cd7ce5494',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);

void setPersistence(auth, browserLocalPersistence).catch(() => undefined);

export const db = initializeFirestore(firebaseApp, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager(),
  }),
});
