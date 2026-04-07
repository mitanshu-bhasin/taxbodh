// lib/firebase-admin.js
// Firebase Admin SDK — server-side only (API routes, server components)
// Uses a service account for privileged Firestore access (bypasses security rules)
// Lazy-initialized to avoid crashing during `next build` static page collection

import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

let _adminDb = null;

function getAdminDb() {
  if (_adminDb) return _adminDb;

  // Reuse existing app if already initialized (e.g., hot reload)
  if (getApps().length > 0) {
    _adminDb = getFirestore(getApps()[0]);
    return _adminDb;
  }

  // Build credentials from individual env vars (avoids storing a JSON file)
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin credentials. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in .env.local"
    );
  }

  const app = initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });

  _adminDb = getFirestore(app);
  return _adminDb;
}

export { getAdminDb };
