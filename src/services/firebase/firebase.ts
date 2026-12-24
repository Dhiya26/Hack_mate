import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, initializeFirestore, Firestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage, FirebaseStorage, connectStorageEmulator } from 'firebase/storage';
import { getFunctions, Functions, connectFunctionsEmulator } from 'firebase/functions';
import { getDatabase, Database, connectDatabaseEmulator } from 'firebase/database';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyA80u-RS3d6UFpcnwG34w09i_fFkgz409w',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'hack-mate-d216d.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'hack-mate-d216d',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'hack-mate-d216d.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '110652460978',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:110652460978:web:b4a6fe0c45f4bdcc299eab',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || 'https://hack-mate-d216d-default-rtdb.asia-southeast1.firebasedatabase.app',
};

/**
 * Checks whether valid Firebase credentials have been supplied.
 */
export const isFirebaseConfigured = (): boolean => {
  return Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.apiKey !== 'your-api-key' &&
    firebaseConfig.projectId !== 'your-firebase-project-id'
  );
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let functions: Functions | null = null;
let rtdb: Database | null = null;

if (isFirebaseConfigured()) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    try {
      db = initializeFirestore(app, {
        experimentalAutoDetectLongPolling: true,
      });
    } catch {
      db = getFirestore(app);
    }
    storage = getStorage(app);
    functions = getFunctions(app);
    try {
      rtdb = getDatabase(app);
    } catch (rtdbErr) {
      console.warn('Realtime Database initialization warning:', rtdbErr);
    }

    // Optional emulator connection for local testing
    if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
      try {
        connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
        connectFirestoreEmulator(db, '127.0.0.1', 8080);
        connectStorageEmulator(storage, '127.0.0.1', 9199);
        connectFunctionsEmulator(functions, '127.0.0.1', 5001);
        if (rtdb) connectDatabaseEmulator(rtdb, '127.0.0.1', 9000);
        console.info('Connected to Firebase Local Emulator Suite.');
      } catch (emuError) {
        console.warn('Firebase emulator connection note:', emuError);
      }
    }
  } catch (error) {
    console.warn('Firebase initialization error, running in demo fallback:', error);
  }
} else {
  console.info('HackMate: Firebase config not detected. Demo interactive mode active.');
}

export { app, auth, db, storage, functions, rtdb };
