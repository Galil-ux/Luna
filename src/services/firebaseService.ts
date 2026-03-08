import { initializeApp, FirebaseApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDocs, query, where, deleteDoc, Firestore } from 'firebase/firestore';
import { getAuth, signInAnonymously, Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, onAuthStateChanged, User } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Lazy initialization to avoid crashing if config is missing
let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

const getFirebase = () => {
  if (!app && firebaseConfig.apiKey) {
    try {
      app = initializeApp(firebaseConfig);
      db = getFirestore(app);
      auth = getAuth(app);
    } catch (e) {
      console.error("Firebase initialization failed", e);
    }
  }
  return { app, db, auth };
};

export const authenticateAnonymously = async () => {
  const { auth } = getFirebase();
  if (!auth) throw new Error("Firebase not initialized");
  
  try {
    const userCredential = await signInAnonymously(auth);
    return userCredential.user;
  } catch (error: any) {
    if (error.code !== 'auth/admin-restricted-operation') {
      console.error("Error signing in anonymously:", error);
    }
    throw error;
  }
};

export const signUp = async (email: string, password: string) => {
  const { auth } = getFirebase();
  if (!auth) throw new Error("Firebase not initialized");
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(userCredential.user);
  return userCredential.user;
};

export const signIn = async (email: string, password: string) => {
  const { auth } = getFirebase();
  if (!auth) throw new Error("Firebase not initialized");
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const resendVerification = async () => {
  const { auth } = getFirebase();
  if (!auth || !auth.currentUser) throw new Error("No user logged in");
  await sendEmailVerification(auth.currentUser);
};

export const checkVerificationStatus = async (): Promise<boolean> => {
  const { auth } = getFirebase();
  if (!auth || !auth.currentUser) return false;
  await auth.currentUser.reload();
  return auth.currentUser.emailVerified;
};

export const subscribeToAuthChanges = (callback: (user: User | null) => void) => {
  const { auth } = getFirebase();
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
};
export const saveEncryptedEntry = async (userId: string, entryId: string, encryptedData: any) => {
  const { db } = getFirebase();
  if (!db) return;

  const entryRef = doc(db, 'users', userId, 'diary', entryId);
  await setDoc(entryRef, {
    ...encryptedData,
    updatedAt: Date.now(),
  });
};

export const getEncryptedEntries = async (userId: string) => {
  const { db } = getFirebase();
  if (!db) return [];

  const diaryRef = collection(db, 'users', userId, 'diary');
  const q = query(diaryRef);
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const deleteEncryptedEntry = async (userId: string, entryId: string) => {
  const { db } = getFirebase();
  if (!db) return;

  const entryRef = doc(db, 'users', userId, 'diary', entryId);
  await deleteDoc(entryRef);
};
