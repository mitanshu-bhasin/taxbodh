// lib/firebase-admin.js
// Firebase Admin SDK — server-side only (API routes, server components)
// Uses a service account for privileged Firestore access (bypasses security rules)
// Lazy-initialized to avoid crashing during `next build` static page collection

import { initializeApp, getApps, getApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const ADMIN_APP_NAME = "firebase-admin-app";

function getAdminApp() {
  // Check if already initialized (avoids duplicate app error on hot reload)
  const existingApps = getApps();
  const existing = existingApps.find((a) => a.name === ADMIN_APP_NAME);
  if (existing) return existing;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin credentials. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local"
    );
  }

  return initializeApp(
    {
      credential: cert({ projectId, clientEmail, privateKey }),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    },
    ADMIN_APP_NAME
  );
}

let _adminDb = null;

function getAdminDb() {
  if (_adminDb) return _adminDb;
  _adminDb = getFirestore(getAdminApp());
  return _adminDb;
}

export { getAdminDb, getAdminApp };
