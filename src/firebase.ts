import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  Firestore,
} from 'firebase/firestore';
import { JournalInteraction } from './types';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Firestore with specific database ID if provided
export const db: Firestore = firebaseConfig.firestoreDatabaseId &&
  firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Helper: Strip undefined values from Firestore payloads (Zero-Crash Payload Hygiene)
export function sanitizeForFirestore<T extends Record<string, any>>(obj: T): T {
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) {
      continue;
    }
    if (value !== null && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      clean[key] = sanitizeForFirestore(value);
    } else if (Array.isArray(value)) {
      clean[key] = value.map((item) =>
        item !== null && typeof item === 'object' ? sanitizeForFirestore(item) : item
      ).filter((item) => item !== undefined);
    } else {
      clean[key] = value;
    }
  }
  return clean as T;
}

// User-Isolated Firestore Operations: /users/{userId}/interactions/{interactionId}

export function getUserInteractionsRef(userId: string) {
  if (!userId) throw new Error('User ID is required for Firestore path isolation.');
  return collection(db, 'users', userId, 'interactions');
}

export function getUserInteractionDoc(userId: string, interactionId: string) {
  if (!userId || !interactionId) throw new Error('User ID and Interaction ID are required.');
  return doc(db, 'users', userId, 'interactions', interactionId);
}

// Save or Update Interaction
export async function saveUserInteraction(
  userId: string,
  interaction: JournalInteraction
): Promise<void> {
  if (!userId) {
    throw new Error('Unauthorized: Missing authenticated user ID.');
  }

  const docRef = getUserInteractionDoc(userId, interaction.id);
  const sanitized = sanitizeForFirestore({
    ...interaction,
    userId,
    updatedAt: new Date().toISOString(),
  });

  await setDoc(docRef, sanitized, { merge: true });
}

// Delete Interaction
export async function deleteUserInteraction(
  userId: string,
  interactionId: string
): Promise<void> {
  if (!userId || !interactionId) {
    throw new Error('Missing IDs for deletion.');
  }
  const docRef = getUserInteractionDoc(userId, interactionId);
  await deleteDoc(docRef);
}

// Toggle Pin status on an Interaction
export async function togglePinInteraction(
  userId: string,
  interactionId: string,
  currentPinned: boolean
): Promise<void> {
  if (!userId || !interactionId) {
    throw new Error('Missing IDs to pin interaction.');
  }
  const docRef = getUserInteractionDoc(userId, interactionId);
  await setDoc(docRef, { pinned: !currentPinned, updatedAt: new Date().toISOString() }, { merge: true });
}

// Subscribe to User's Interactions (Real-time updates)
export function subscribeToUserInteractions(
  userId: string,
  onUpdate: (interactions: JournalInteraction[]) => void,
  onError: (error: Error) => void
) {
  if (!userId) {
    onUpdate([]);
    return () => {};
  }

  const interactionsRef = getUserInteractionsRef(userId);
  const q = query(interactionsRef, orderBy('updatedAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: JournalInteraction[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...(docSnap.data() as any) });
      });
      onUpdate(list);
    },
    (err) => {
      console.error('[Firestore onSnapshot Error]:', err);
      onError(err);
    }
  );
}

// Federated Google Sign-In with Fallback
export async function signInWithGoogle(): Promise<User> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error: any) {
    console.warn('Popup sign-in failed, attempting redirect flow...', error);
    if (error.code === 'auth/popup-blocked' || error.code === 'auth/cancelled-popup-request') {
      await signInWithRedirect(auth, googleProvider);
      throw new Error('Redirecting to Google Sign-In...');
    }
    throw error;
  }
}

// Sign Out
export async function logOut(): Promise<void> {
  await signOut(auth);
}
