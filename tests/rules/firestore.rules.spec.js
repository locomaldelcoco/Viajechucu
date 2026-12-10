import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import {
  arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDoc, getDocs,
  query, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore';

const MONTHS = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const daysFromNow = n => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };

let env;
const db = uid => env.authenticatedContext(uid).firestore();

const member = (name, role) => ({ name, role, photoURL: null, joinedAt: new Date() });
const tripData = (startOffset, endOffset) => ({
  name: 'Bariloche', destination: 'Bariloche', createdBy: 'admin', inviteCode: 'ABC123',
  startDate: daysFromNow(startOffset), endDate: daysFromNow(endOffset),
  memberIds: ['admin', 'ana'],
  members: { admin: member('Admin', 'admin'), ana: member('Ana', 'member') },
});
const activity = (proposer, extra = {}) => ({ title: 'Kayak', day: '', proposer: { uid: proposer, name: proposer }, votes: {}, ...extra });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-viajechucu',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async ctx => {
    const admin = ctx.firestore();
    await setDoc(doc(admin, 'trips/open'), tripData(5, 9));
    await setDoc(doc(admin, 'trips/ongoing'), tripData(-2, 3));
    await setDoc(doc(admin, 'trips/finished'), tripData(-20, -15));
    for (const t of ['open', 'ongoing', 'finished']) {
      await setDoc(doc(admin, `trips/${t}/activities/anas`),   activity('ana'));
      await setDoc(doc(admin, `trips/${t}/activities/admins`), activity('admin'));
    }
    await setDoc(doc(admin, 'invites/ABC123'), { tripId: 'open' });
    await setDoc(doc(admin, 'users/ana'), { name: 'Ana' });
  });
});

describe('users', () => {
  it('each user reads and writes only their own document', async () => {
    await assertSucceeds(getDoc(doc(db('ana'), 'users/ana')));
    await assertSucceeds(setDoc(doc(db('ana'), 'users/ana'), { currentTripId: 'open' }, { merge: true }));
    await assertFails(getDoc(doc(db('leo'), 'users/ana')));
    await assertFails(setDoc(doc(db('leo'), 'users/ana'), { currentTripId: 'x' }, { merge: true }));
  });

  it('nothing is readable without signing in', async () => {
    const anon = env.unauthenticatedContext().firestore();
    await assertFails(getDoc(doc(anon, 'trips/open')));
    await assertFails(getDoc(doc(anon, 'invites/ABC123')));
  });
});

describe('creating a trip', () => {
  const newTrip = uid => ({
    name: 'Salta', destination: 'Salta', createdBy: uid, inviteCode: 'XYZ789', startDate: '', endDate: '',
    memberIds: [uid], members: { [uid]: member('Leo', 'admin') }, createdAt: serverTimestamp(),
  });

  it('creates it with its invite in one batch, as its only admin', async () => {
    const leo = db('leo');
    const batch = writeBatch(leo);
    batch.set(doc(leo, 'trips/new'), newTrip('leo'));
    batch.set(doc(leo, 'invites/XYZ789'), { tripId: 'new' });
    await assertSucceeds(batch.commit());
  });

  it('cannot add other people or start as a plain member', async () => {
    await assertFails(setDoc(doc(db('leo'), 'trips/new'), { ...newTrip('leo'), memberIds: ['leo', 'ana'] }));
    await assertFails(setDoc(doc(db('leo'), 'trips/new'), { ...newTrip('leo'), members: { leo: member('Leo', 'member') } }));
    await assertFails(setDoc(doc(db('leo'), 'trips/new'), { ...newTrip('leo'), createdBy: 'ana' }));
  });
});

describe('reading trips', () => {
  it('lists only the trips one belongs to', async () => {
    await assertSucceeds(getDocs(query(collection(db('ana'), 'trips'), where('memberIds', 'array-contains', 'ana'))));
    await assertFails(getDocs(collection(db('leo'), 'trips')));
    await assertFails(getDocs(query(collection(db('leo'), 'trips'), where('inviteCode', '==', 'ABC123'))));
  });

  it('reads a single trip by id', async () => {
    await assertSucceeds(getDoc(doc(db('leo'), 'trips/open')));
  });
});

describe('invites', () => {
  it('can be looked up one by one but never listed or changed', async () => {
    await assertSucceeds(getDoc(doc(db('leo'), 'invites/ABC123')));
    await assertFails(getDocs(collection(db('leo'), 'invites')));
    await assertFails(setDoc(doc(db('admin'), 'invites/ABC123'), { tripId: 'ongoing' }));
    await assertFails(deleteDoc(doc(db('admin'), 'invites/ABC123')));
  });

  it('a member can index an existing trip, with its own code only', async () => {
    await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'trips/ongoing'), { inviteCode: 'OLD123' }));
    await assertSucceeds(setDoc(doc(db('ana'), 'invites/OLD123'), { tripId: 'ongoing' }));
    await assertFails(setDoc(doc(db('ana'), 'invites/FAKE99'), { tripId: 'ongoing' }));
    await assertFails(setDoc(doc(db('leo'), 'invites/OLD124'), { tripId: 'ongoing' }));
  });
});

describe('joining a trip', () => {
  const join = (uid, tripId, role = 'member') => updateDoc(doc(db(uid), `trips/${tripId}`), {
    memberIds: arrayUnion(uid), [`members.${uid}`]: member(uid, role),
  });

  it('adds oneself as a member of an open trip', async () => {
    await assertSucceeds(join('leo', 'open'));
  });

  it('cannot join as admin, join a finished trip or add someone else', async () => {
    await assertFails(join('leo', 'open', 'admin'));
    await assertFails(join('leo', 'finished'));
    await assertFails(updateDoc(doc(db('leo'), 'trips/open'), { memberIds: arrayUnion('zoe'), 'members.zoe': member('Zoe', 'member') }));
  });
});

describe('editing a trip', () => {
  it('only an admin edits the trip data, and not once it is finished', async () => {
    await assertSucceeds(updateDoc(doc(db('admin'), 'trips/open'), { name: 'Bariloche 2027' }));
    await assertFails(updateDoc(doc(db('ana'), 'trips/open'), { name: 'Bariloche 2027' }));
    await assertFails(updateDoc(doc(db('admin'), 'trips/finished'), { name: 'Otro' }));
  });

  it('only an admin picks the theme, and only a known one', async () => {
    await assertSucceeds(updateDoc(doc(db('admin'), 'trips/open'), { theme: 'brasil' }));
    await assertFails(updateDoc(doc(db('ana'), 'trips/open'), { theme: 'brasil' }));
    await assertFails(updateDoc(doc(db('admin'), 'trips/open'), { theme: 'narnia' }));
    await assertFails(updateDoc(doc(db('admin'), 'trips/finished'), { theme: 'brasil' }));
  });

  it('an admin edits the name and destination, never leaving the name empty (RF-02.6)', async () => {
    await assertSucceeds(updateDoc(doc(db('admin'), 'trips/open'), { name: 'Sur', destination: 'Bariloche, Argentina' }));
    await assertFails(updateDoc(doc(db('admin'), 'trips/open'), { name: '' }));
    await assertFails(updateDoc(doc(db('ana'), 'trips/open'), { destination: 'Otro' }));
  });

  it('nobody rewrites who created the trip, nor its invite code on its own', async () => {
    await assertFails(updateDoc(doc(db('admin'), 'trips/open'), { createdBy: 'ana' }));
    await assertFails(updateDoc(doc(db('admin'), 'trips/open'), { inviteCode: 'ZZZ999' }));
  });

  it('an admin makes a member admin; a member cannot promote themselves', async () => {
    await assertFails(updateDoc(doc(db('ana'), 'trips/open'), { 'members.ana.role': 'admin' }));
    await assertSucceeds(updateDoc(doc(db('admin'), 'trips/open'), { 'members.ana.role': 'admin' }));
  });

  it('an admin takes the role from another admin, but never from themselves (RF-04.10, RN-05)', async () => {
    await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'trips/open'), { 'members.ana.role': 'admin' }));
    await assertFails(updateDoc(doc(db('admin'), 'trips/open'), { 'members.admin.role': 'member' }));
    await assertSucceeds(updateDoc(doc(db('admin'), 'trips/open'), { 'members.ana.role': 'member' }));
  });

  it('a member cannot take the role from an admin', async () => {
    await assertFails(updateDoc(doc(db('ana'), 'trips/open'), { 'members.admin.role': 'member' }));
  });

  it('an admin changes the dates and moves activities in one batch, even to finish early', async () => {
    const adminDb = db('admin');
    const batch = writeBatch(adminDb);
    batch.update(doc(adminDb, 'trips/ongoing'), { endDate: daysFromNow(-1) });
    batch.update(doc(adminDb, 'trips/ongoing/activities/admins'), { day: '', updatedAt: serverTimestamp() });
    batch.delete(doc(adminDb, 'trips/ongoing/activities/anas'));
    await assertSucceeds(batch.commit());
  });
});

describe('replacing the invite code (RF-04.12, RN-09)', () => {
  const replace = (uid, tripId, { newCode = 'NEW456', oldCode = 'ABC123', removeOld = true } = {}) => {
    const userDb = db(uid);
    const batch = writeBatch(userDb);
    batch.update(doc(userDb, `trips/${tripId}`), { inviteCode: newCode });
    batch.set(doc(userDb, `invites/${newCode}`), { tripId });
    if (removeOld) batch.delete(doc(userDb, `invites/${oldCode}`));
    return batch.commit();
  };

  it('an admin swaps the code, and the old one stops working', async () => {
    await assertSucceeds(replace('admin', 'open'));
    await env.withSecurityRulesDisabled(async ctx => {
      const old = await getDoc(doc(ctx.firestore(), 'invites/ABC123'));
      if (old.exists()) throw new Error('the old invite should be gone');
    });
  });

  it('cannot keep the old code alive or skip the new invite', async () => {
    await assertFails(replace('admin', 'open', { removeOld: false }));
    const adminDb = db('admin');
    const batch = writeBatch(adminDb);
    batch.update(doc(adminDb, 'trips/open'), { inviteCode: 'NEW456' });
    batch.delete(doc(adminDb, 'invites/ABC123'));
    await assertFails(batch.commit());
  });

  it('a member cannot replace it, nor anyone on a finished trip', async () => {
    await assertFails(replace('ana', 'open'));
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'invites/FIN123'), { tripId: 'finished' }));
    await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'trips/finished'), { inviteCode: 'FIN123' }));
    await assertFails(replace('admin', 'finished', { oldCode: 'FIN123' }));
  });

  it('works for an older trip whose code was never indexed', async () => {
    await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'trips/ongoing'), { inviteCode: 'OLD123' }));
    await assertSucceeds(replace('admin', 'ongoing', { oldCode: 'OLD123', removeOld: false }));
  });
});

describe('leaving and removing members', () => {
  it('a member leaves an open trip', async () => {
    await assertSucceeds(updateDoc(doc(db('ana'), 'trips/open'), { memberIds: arrayRemove('ana'), 'members.ana': deleteField() }));
  });

  it('a member cannot remove someone else', async () => {
    await assertFails(updateDoc(doc(db('ana'), 'trips/open'), { memberIds: arrayRemove('admin'), 'members.admin': deleteField() }));
  });

  it('the last admin leaves and hands the role over in the same update', async () => {
    await assertSucceeds(updateDoc(doc(db('admin'), 'trips/open'), {
      memberIds: arrayRemove('admin'), 'members.admin': deleteField(), 'members.ana.role': 'admin',
    }));
  });

  it('nobody leaves or is removed once the trip is finished', async () => {
    await assertFails(updateDoc(doc(db('ana'), 'trips/finished'), { memberIds: arrayRemove('ana'), 'members.ana': deleteField() }));
    await assertFails(updateDoc(doc(db('admin'), 'trips/finished'), { memberIds: arrayRemove('ana'), 'members.ana': deleteField() }));
  });

  it('only the last member deletes the trip', async () => {
    await assertFails(deleteDoc(doc(db('admin'), 'trips/open')));
    await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'trips/open'), { memberIds: ['admin'], 'members.ana': deleteField() }));
    await assertSucceeds(deleteDoc(doc(db('admin'), 'trips/open')));
  });
});

describe('activities', () => {
  const act = (uid, trip, id = 'anas') => doc(db(uid), `trips/${trip}/activities/${id}`);

  it('only members read them', async () => {
    await assertSucceeds(getDocs(collection(db('ana'), 'trips/open/activities')));
    await assertFails(getDocs(collection(db('leo'), 'trips/open/activities')));
  });

  it('members propose in their own name on open trips only', async () => {
    await assertSucceeds(setDoc(act('ana', 'open', 'new'), activity('ana')));
    await assertFails(setDoc(act('ana', 'open', 'new'), activity('admin')));
    await assertFails(setDoc(act('ana', 'open', 'new'), activity('ana', { votes: { admin: true } })));
    await assertFails(setDoc(act('leo', 'open', 'new'), activity('leo')));
    await assertFails(setDoc(act('ana', 'finished', 'new'), activity('ana')));
  });

  it('each member votes and confirms attendance only for themselves', async () => {
    await assertSucceeds(updateDoc(act('ana', 'open', 'admins'), { 'votes.ana': true }));
    await assertSucceeds(updateDoc(act('ana', 'open', 'admins'), { 'rsvp.ana': 'going' }));
    await assertFails(updateDoc(act('ana', 'open', 'admins'), { 'votes.admin': true }));
    await assertFails(updateDoc(act('ana', 'open', 'admins'), { 'rsvp.admin': 'going' }));
    await assertFails(updateDoc(act('ana', 'finished', 'admins'), { 'votes.ana': true }));
  });

  it('the proposer or an admin edits it, but never the proposer, votes or attendance', async () => {
    await assertSucceeds(updateDoc(act('ana', 'open', 'anas'), { title: 'Kayak doble', updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(act('admin', 'open', 'anas'), { time: '10:00' }));
    await assertFails(updateDoc(act('ana', 'open', 'admins'), { title: 'Mío' }));
    await assertFails(updateDoc(act('ana', 'open', 'anas'), { title: 'X', proposer: { uid: 'admin', name: 'Admin' } }));
    await assertFails(updateDoc(act('ana', 'open', 'anas'), { title: 'X', votes: { ana: true, admin: true } }));
    await assertFails(updateDoc(act('ana', 'finished', 'anas'), { title: 'X' }));
  });

  it('the proposer or an admin deletes it, while the trip is open', async () => {
    await assertFails(deleteDoc(act('ana', 'open', 'admins')));
    await assertSucceeds(deleteDoc(act('ana', 'open', 'anas')));
    await assertSucceeds(deleteDoc(act('admin', 'open', 'admins')));
    await assertFails(deleteDoc(act('admin', 'finished', 'anas')));
  });
});
