// lib/auth.js
// Authentication utilities — Google + Email/Password with Email Verification

import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "./firebase";
import { createUserDocument } from "./firestore";

const googleProvider = new GoogleAuthProvider();

/**
 * Sign in with Google via popup.
 * On first sign-in, a user document is created in Firestore with 100 credits.
 */
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    await createUserDocument(result.user);
    return result;
  } catch (error) {
    console.error("Google Sign-In Error:", error.code, error.message);
    throw error;
  }
}

/**
 * Sign up with email and password.
 * Creates user, sends verification email, and creates Firestore document.
 */
export async function signUpWithEmail(email, password) {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    // Send email verification link
    await sendEmailVerification(result.user);
    // Create Firestore document
    await createUserDocument(result.user);
    return result;
  } catch (error) {
    console.error("Email Sign-Up Error:", error.code, error.message);
    throw error;
  }
}

/**
 * Sign in with email and password.
 */
export async function signInWithEmail(email, password) {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result;
  } catch (error) {
    console.error("Email Sign-In Error:", error.code, error.message);
    throw error;
  }
}

/**
 * Resend email verification to the current user.
 */
export async function resendVerificationEmail() {
  try {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  } catch (error) {
    console.error("Resend Verification Error:", error.code, error.message);
    throw error;
  }
}

/**
 * Send password reset email.
 */
export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error("Password Reset Error:", error.code, error.message);
    throw error;
  }
}

/**
 * Sign out the current user.
 */
export async function signOutUser() {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error("Sign-Out Error:", error.message);
    throw error;
  }
}

/**
 * Subscribe to auth state changes.
 */
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Reload the current user (to refresh emailVerified status).
 */
export async function reloadCurrentUser() {
  if (auth.currentUser) {
    await auth.currentUser.reload();
    return auth.currentUser;
  }
  return null;
}
