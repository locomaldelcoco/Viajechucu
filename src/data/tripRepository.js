import { FB_DB, FieldValue } from './firebase';

const trips = () => FB_DB.collection('trips');

function toTrip(doc) {
  const data = doc.data();
  return { id: doc.id, ...data, createdAt: data.createdAt?.toDate?.() ?? null };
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

export async function addMemberByInviteCode(code, user) {
  const snap = await trips()
    .where('inviteCode', '==', code.toUpperCase().trim())
    .limit(1)
    .get();
  if (snap.empty) throw new Error('Código inválido. Pedíselo a quien creó el viaje.');
  const doc  = snap.docs[0];
  const data = doc.data();
  if (data.memberIds && data.memberIds.includes(user.uid)) return doc.id;
  await doc.ref.update({
    memberIds: FieldValue.arrayUnion(user.uid),
    [`members.${user.uid}`]: newMember(user, 'member'),
  });
  return doc.id;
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

export async function removeTripMember(tripId, memberId) {
  await trips().doc(tripId).update({
    memberIds:               FieldValue.arrayRemove(memberId),
    [`members.${memberId}`]: FieldValue.delete(),
  });
}

export async function deleteTrip(tripId) {
  await trips().doc(tripId).delete();
}
