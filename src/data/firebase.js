import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBeSKdhxxCggk9f89VEzyj1ZuiEtcSlGnk",
  authDomain: "viajechucu.firebaseapp.com",
  projectId: "viajechucu",
  storageBucket: "viajechucu.firebasestorage.app",
  messagingSenderId: "885156857434",
  appId: "1:885156857434:web:9916fee3fe41c9cecbfa63"
};

firebase.initializeApp(firebaseConfig);

export const FB_AUTH = firebase.auth();
export const FB_DB   = firebase.firestore();

// Local development only: `VITE_FIREBASE_EMULATORS=true npm run dev` with `firebase emulators:start`.
if (import.meta.env.VITE_FIREBASE_EMULATORS === 'true') {
  FB_AUTH.useEmulator('http://127.0.0.1:9099');
  FB_DB.useEmulator('127.0.0.1', 8080);
  // The Google popup needs internet; the Auth emulator accepts an unsigned test identity instead.
  window.__signInAsTestUser = (sub, name) => FB_AUTH.signInWithCredential(
    GoogleAuthProvider.credential(JSON.stringify({ sub, name, email: `${sub}@test.com`, email_verified: true })),
  );
}
export const FieldValue = firebase.firestore.FieldValue;
export const GoogleAuthProvider = firebase.auth.GoogleAuthProvider;
