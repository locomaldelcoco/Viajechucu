import { FB_DB, FieldValue } from './firebase';

const activities = tripId => FB_DB.collection('trips').doc(tripId).collection('activities');

export async function getActivities(tripId) {
  const snap = await activities(tripId).get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addActivity(tripId, data) {
  const ref = activities(tripId).doc();
  await ref.set({ ...data, createdAt: FieldValue.serverTimestamp() });
  return ref.id;
}

export async function updateActivity(tripId, actId, fields) {
  await activities(tripId).doc(actId).update({ ...fields, updatedAt: FieldValue.serverTimestamp() });
}

export async function removeActivity(tripId, actId) {
  await activities(tripId).doc(actId).delete();
}

export async function toggleVote(tripId, actId, uid, hasVoted) {
  await activities(tripId).doc(actId).update({
    [`votes.${uid}`]: hasVoted ? FieldValue.delete() : true,
  });
}

export async function updateRsvp(tripId, actId, uid, status) {
  await activities(tripId).doc(actId).update({
    [`rsvp.${uid}`]: status === null ? FieldValue.delete() : status,
  });
}

export function subscribeToActivities(tripId, onChange) {
  return activities(tripId).onSnapshot(snap => onChange(snap.docChanges()));
}
