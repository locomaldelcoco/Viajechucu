import { FB_AUTH, FB_DB, FieldValue, GoogleAuthProvider } from './firebase';

export { FB_AUTH };

export function onAuthChange(callback) {
  return FB_AUTH.onAuthStateChanged(callback);
}

export async function signInWithGoogle() {
  const result = await FB_AUTH.signInWithPopup(new GoogleAuthProvider());
  const user   = result.user;
  const ref    = FB_DB.collection('users').doc(user.uid);
  const snap   = await ref.get();
  if (!snap.exists) {
    await ref.set({
      name:      user.displayName,
      email:     user.email,
      photoURL:  user.photoURL,
      createdAt: FieldValue.serverTimestamp(),
    });
  }
  return user;
}

export function fbSignOut() {
  return FB_AUTH.signOut();
}
