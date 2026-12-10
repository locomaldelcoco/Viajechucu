import { FB_DB, FieldValue } from './firebase';

const trips   = () => FB_DB.collection('trips');
const invites = () => FB_DB.collection('invites');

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
  const inviteCode = generateInviteCode();
  const batch = FB_DB.batch();
  batch.set(ref, {
    name:        data.name,
    destination: data.destination || data.name,
    startDate:   data.startDate   || '',
    endDate:     data.endDate     || '',
    createdBy:   user.uid,
    createdAt:   FieldValue.serverTimestamp(),
    inviteCode,
    memberIds:   [user.uid],
    members:     { [user.uid]: newMember(user, 'admin') },
  });
  batch.set(invites().doc(inviteCode), { tripId: ref.id });
  await batch.commit();
  return ref.id;
}

// Codes live in invites/{code} because security rules cannot allow searching trips by code
// without also allowing anyone to list every trip.
export async function findTripByInviteCode(code) {
  const invite = await invites().doc(code.toUpperCase().trim()).get();
  return invite.exists ? getTrip(invite.data().tripId) : null;
}

// Trips created before invites/{code} existed get their entry the first time a member loads them.
export async function ensureInviteIndexed(trip) {
  if (!trip.inviteCode) return;
  const ref = invites().doc(trip.inviteCode);
  if (!(await ref.get()).exists) await ref.set({ tripId: trip.id });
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

// Dates and every affected activity change in one batch, so the plan never mixes old and new days.
export async function applyTripDateChange(tripId, { startDate, endDate }, dayChanges, deletedActivityIds) {
  const tripRef = trips().doc(tripId);
  const batch   = FB_DB.batch();
  batch.update(tripRef, { startDate, endDate });
  for (const [actId, day] of Object.entries(dayChanges)) {
    batch.update(tripRef.collection('activities').doc(actId), { day, updatedAt: FieldValue.serverTimestamp() });
  }
  for (const actId of deletedActivityIds) batch.delete(tripRef.collection('activities').doc(actId));
  await batch.commit();
}

// Promoting the new admin in the same update keeps the trip from ever being left without one.
export async function removeTripMember(tripId, memberId, newAdminId = null) {
  await trips().doc(tripId).update({
    memberIds:               FieldValue.arrayRemove(memberId),
    [`members.${memberId}`]: FieldValue.delete(),
    ...(newAdminId && { [`members.${newAdminId}.role`]: 'admin' }),
  });
}

export async function updateTripInfo(tripId, { name, destination }) {
  await trips().doc(tripId).update({ name, destination });
}

// RN-09: the trip, its new invite and the removal of the old one go in one batch, so the old code
// stops working at the same moment the new one starts. Returns the new code.
export async function replaceInviteCode(tripId, oldCode) {
  let code = generateInviteCode();
  for (let tries = 1; (await invites().doc(code).get()).exists; tries++) {
    if (tries >= 5) throw new Error('No se pudo generar un código nuevo. Intentá de nuevo.');
    code = generateInviteCode();
  }
  const batch = FB_DB.batch();
  batch.update(trips().doc(tripId), { inviteCode: code });
  batch.set(invites().doc(code), { tripId });
  // Trips older than invites/{code} may have no entry for their old code.
  if (oldCode && (await invites().doc(oldCode).get()).exists) batch.delete(invites().doc(oldCode));
  await batch.commit();
  return code;
}

export async function updateTripTheme(tripId, theme) {
  await trips().doc(tripId).update({ theme });
}

export async function setMemberRole(tripId, memberId, role) {
  await trips().doc(tripId).update({ [`members.${memberId}.role`]: role });
}

export async function deleteTrip(tripId) {
  await trips().doc(tripId).delete();
}
