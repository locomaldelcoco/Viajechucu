import { FB_DB } from './firebase';

const userDoc = uid => FB_DB.collection('users').doc(uid);

export async function getCurrentTripId(uid) {
  const snap = await userDoc(uid).get();
  return snap.exists ? snap.data().currentTripId ?? null : null;
}

export async function setCurrentTripId(uid, tripId) {
  await userDoc(uid).set({ currentTripId: tripId }, { merge: true });
}
