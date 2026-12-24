'use client'

/**
 * lib/firebase.ts
 * ─────────────────────────────────────────────────────────
 * Initializes the Firebase App and exports the Realtime Database instance.
 *
 * All NEXT_PUBLIC_FIREBASE_* env vars are injected at build time.
 * The app is initialized once (singleton) to avoid duplicate-app errors
 * during Next.js hot-reload.
 */

import { initializeApp, getApps, getApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
}

if (typeof window !== 'undefined' && !firebaseConfig.projectId) {
  console.error("🔥 FIREBASE INIT ERROR: Project ID is missing. Please check your .env.local file or Vercel Environment Variables.");
}

/** Singleton Firebase App — survives Next.js HMR reloads */
const app = !getApps().length ? initializeApp(firebaseConfig as any) : getApp()

import { getFirestore } from 'firebase/firestore'

/** Firebase Realtime Database instance */
export const db = getDatabase(app)

/** Firebase Auth instance */
export const auth = getAuth(app)

/** Firestore instance */
export const firestore = getFirestore(app)

/** Google Auth Provider */
export const googleProvider = new GoogleAuthProvider()

export default app
