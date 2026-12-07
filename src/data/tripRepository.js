import { FB_DB, FieldValue } from './firebase';

const trips = () => FB_DB.collection('trips');

const toDate = ts => ts?.toDate?.() ?? null;

function toTrip(doc) {
  const data = doc.data();
  const members = Object.fromEntries(
    Object.entries(data.members || {}).map(([uid, m]) => [uid, { ...m, joinedAt: toDate(m.joinedAt) }]),
  );
  return { id: doc.id, ...data, members, createdAt: toDate(data.createdAt) };
}

function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

function newMember(user, role) {
  return {
    name:     user.displayName || 'Viajero',
    photoURL: user.photoURL    || null,
    role,
    joinedAt: FieldValue.serverTimestamp(),
  };
}

export async function insertTrip(data, user) {
  const ref = trips().doc();
  await ref.set({
    name:        data.name,
    destination: data.destination || data.name,
    startDate:   data.startDate   || '',
    endDate:     data.endDate     || '',
    createdBy:   user.uid,
    createdAt:   FieldValue.serverTimestamp(),
    inviteCode:  generateInviteCode(),
    memberIds:   [user.uid],
    members:     { [user.uid]: newMember(user, 'admin') },
  });
  return ref.id;
}

export async function findTripByInviteCode(code) {
  const snap = await trips().where('inviteCode', '==', code.toUpperCase().trim()).limit(1).get();
  return snap.empty ? null : toTrip(snap.docs[0]);
}

export async function addMember(tripId, user) {
  await trips().doc(tripId).update({
    memberIds: FieldValue.arrayUnion(user.uid),
    [`members.${user.uid}`]: newMember(user, 'member'),
  });
}

export async function findTripsByMember(uid) {
  const snap = await trips().where('memberIds', 'array-contains', uid).get();
  return snap.docs.map(toTrip);
}

export async function getTrip(tripId) {
  const doc = await trips().doc(tripId).get();
  return doc.exists ? toTrip(doc) : null;
}

export async function updateTripDates(tripId, startDate, endDate) {
  await trips().doc(tripId).update({ startDate, endDate });
}

// Promoting the new admin in the same update keeps the trip from ever being left without one.
export async function removeTripMember(tripId, memberId, newAdminId = null) {
  await trips().doc(tripId).update({
    memberIds:               FieldValue.arrayRemove(memberId),
    [`members.${memberId}`]: FieldValue.delete(),
    ...(newAdminId && { [`members.${newAdminId}.role`]: 'admin' }),
  });
}

export async function setMemberRole(tripId, memberId, role) {
  await trips().doc(tripId).update({ [`members.${memberId}.role`]: role });
}

export async function deleteTrip(tripId) {
  await trips().doc(tripId).delete();
}
