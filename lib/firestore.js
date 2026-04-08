// lib/firestore.js
// Firestore utilities — user document management

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

/**
 * Create a user document in Firestore on first sign-in.
 * If the document already exists (returning user), this is a no-op.
 *
 * Schema:
 *   users/{uid}
 *     - uid: string
 *     - email: string
 *     - displayName: string
 *     - photoURL: string
 *     - credits: number (default 100)
 *     - created_at: Firestore server timestamp
 *
 * @param {import("firebase/auth").User} user - The Firebase Auth user object
 * @returns {Promise<void>}
 */
export async function createUserDocument(user) {
  if (!user) return;

  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  // Only create the document if the user is signing in for the first time
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || "",
      photoURL: user.photoURL || "",
      credits: 100,
      created_at: serverTimestamp(),
    });
    console.log(`New user document created for ${user.email}`);
  }
}

/**
 * Fetch a user document from Firestore.
 * @param {string} uid
 * @returns {Promise<Object|null>} User data or null if not found
 */
export async function getUserDocument(uid) {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  return userSnap.exists() ? userSnap.data() : null;
}

/**
 * Deduct credits from a user's account.
 * @param {string} uid
 * @param {number} amount - Credits to deduct
 * @returns {Promise<void>}
 */
export async function deductCredits(uid, amount) {
  const userData = await getUserDocument(uid);
  if (!userData) throw new Error("User not found");
  if (userData.credits < amount) throw new Error("Insufficient credits");

  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    credits: userData.credits - amount,
  });
}

/**
 * Add credits to a user's account.
 * @param {string} uid
 * @param {number} amount - Credits to add
 * @returns {Promise<void>}
 */
export async function addCredits(uid, amount) {
  const userData = await getUserDocument(uid);
  if (!userData) throw new Error("User not found");

  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, {
    credits: (userData.credits || 0) + amount,
  });
}

/**
 * Fetch all users from Firestore (Admin only use case).
 * @returns {Promise<Array>}
 */
export async function getAllUsers() {
  const { collection, getDocs, query, orderBy } = await import("firebase/firestore");
  const usersRef = collection(db, "users");
  const q = query(usersRef, orderBy("created_at", "desc"));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
