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
export const FieldValue = firebase.firestore.FieldValue;
export const GoogleAuthProvider = firebase.auth.GoogleAuthProvider;
