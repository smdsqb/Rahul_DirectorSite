import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

/*
 * Firebase client config — public by design (Firebase web API keys are not
 * secrets; access is controlled by Security Rules, not this file).
 * Project: rcustudios2026
 */
export const firebaseConfig = {
  apiKey: "AIzaSyCJnRuikNBw52W5Tf3IgYmHarWkcoPPXKc",
  authDomain: "rcustudios2026.firebaseapp.com",
  projectId: "rcustudios2026",
  storageBucket: "rcustudios2026.firebasestorage.app",
  messagingSenderId: "1009011101127",
  appId: "1:1009011101127:web:d97bd7117e89308e581de2",
  measurementId: "G-1R0YWDZSHG",
};

// Initialise once (guards against hot-reload double-init).
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

/** Firebase Authentication — Google sign-in + email/password. */
export const auth = getAuth(app);

/** Cloud Firestore — the posts database (replaces Postgres/Neon). */
export const fdb = getFirestore(app);

/** Cloud Storage — holds photos embedded in notes. */
export const storage = getStorage(app);

/** Google auth provider, styled for the popup flow. */
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export default app;
