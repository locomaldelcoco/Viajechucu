import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../data/tripRepository', () => ({
  insertTrip: vi.fn(async () => 'new-trip'),
  findTripByInviteCode: vi.fn(),
  addMember: vi.fn(),
  applyTripDateChange: vi.fn(),
  removeTripMember: vi.fn(),
  setMemberRole: vi.fn(),
  updateTripTheme: vi.fn(),
  deleteTrip: vi.fn(),
}));
vi.mock('../data/userRepository', () => ({
  getCurrentTripId: vi.fn(async () => null),
  setCurrentTripId: vi.fn(),
}));
vi.mock('../data/activityRepository', () => ({
  getActivities: vi.fn(async () => []),
  addActivity: vi.fn(async () => 'new-activity'),
  updateActivity: vi.fn(),
  toggleVote: vi.fn(),
  updateRsvp: vi.fn(),
  removeActivity: vi.fn(),
}));

import * as tripRepo from '../data/tripRepository';
import * as activityRepo from '../data/activityRepository';
import { createTrip } from './createTrip';
import { joinTrip } from './joinTrip';
import { leaveTrip } from './leaveTrip';
import { changeTripDates } from './changeTripDates';
import { removeMember } from './removeMember';
import { proposeActivity } from './proposeActivity';
import { voteActivity } from './voteActivity';
import { setAttendance } from './setAttendance';
import { deleteActivity } from './deleteActivity';
import { editActivity } from './editActivity';
import { makeAdmin } from './makeAdmin';
import { setTripTheme } from './setTripTheme';
import { NotAllowedError } from './guard';

const MONTHS = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dateFromNow = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const daysFromNow = n => { const d = dateFromNow(n); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const isoFromNow  = n => { const d = dateFromNow(n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const members = { admin: { role: 'admin' }, ana: { role: 'member' } };
const openTrip     = { id: 'open', startDate: daysFromNow(5),   endDate: daysFromNow(9),  members };
const finishedTrip = { id: 'done', startDate: daysFromNow(-20), endDate: daysFromNow(-15), members };
const ana   = { uid: 'ana', displayName: 'Ana' };
const admin = { uid: 'admin', displayName: 'Admin' };

beforeEach(() => vi.clearAllMocks());

describe('createTrip', () => {
  it('rejects past dates without saving (RN-11)', async () => {
    await expect(createTrip({ name: 'X', startDate: daysFromNow(-1), endDate: daysFromNow(3) }, ana))
      .rejects.toBeInstanceOf(NotAllowedError);
    expect(tripRepo.insertTrip).not.toHaveBeenCalled();
  });

  it('saves a trip that starts today', async () => {
    await expect(createTrip({ name: 'X', startDate: daysFromNow(0), endDate: daysFromNow(3) }, ana)).resolves.toBe('new-trip');
  });
});

describe('joinTrip', () => {
  it('rejects an unknown code', async () => {
    tripRepo.findTripByInviteCode.mockResolvedValue(null);
    await expect(joinTrip('ZZZ999', ana)).rejects.toThrow(/Código inválido/);
  });

  it('does not add members to a finished trip', async () => {
    tripRepo.findTripByInviteCode.mockResolvedValue(finishedTrip);
    await expect(joinTrip('ABC123', { uid: 'new' })).rejects.toThrow(/finalizó/);
    expect(tripRepo.addMember).not.toHaveBeenCalled();
  });

  it('lets an existing member reopen a finished trip without writing', async () => {
    tripRepo.findTripByInviteCode.mockResolvedValue(finishedTrip);
    await expect(joinTrip('ABC123', ana)).resolves.toBe('done');
    expect(tripRepo.addMember).not.toHaveBeenCalled();
  });

  it('adds a new member to an open trip', async () => {
    tripRepo.findTripByInviteCode.mockResolvedValue(openTrip);
    await joinTrip('ABC123', { uid: 'new' });
    expect(tripRepo.addMember).toHaveBeenCalledWith('open', { uid: 'new' });
  });
});

describe('finished trips are read-only (RN-04)', () => {
  const activity = { id: 'a1', proposer: { uid: 'ana' } };

  it.each([
    ['propose',   () => proposeActivity(finishedTrip, ana, { title: 'X' }), activityRepo.addActivity],
    ['vote',      () => voteActivity(finishedTrip, 'a1', 'ana', false),     activityRepo.toggleVote],
    ['rsvp',      () => setAttendance(finishedTrip, 'a1', 'ana', 'going'),  activityRepo.updateRsvp],
    ['delete',    () => deleteActivity(finishedTrip, activity, 'admin'),    activityRepo.removeActivity],
    ['edit',      () => editActivity(finishedTrip, activity, 'ana', { title: 'Y' }), activityRepo.updateActivity],
    ['dates',     () => changeTripDates(finishedTrip, 'admin', daysFromNow(1), daysFromNow(2)), tripRepo.applyTripDateChange],
    ['expel',     () => removeMember(finishedTrip, 'admin', 'ana'),         tripRepo.removeTripMember],
    ['leave',     () => leaveTrip(finishedTrip, 'ana'),                     tripRepo.removeTripMember],
    ['make admin', () => makeAdmin(finishedTrip, 'admin', 'ana'),            tripRepo.setMemberRole],
    ['theme',     () => setTripTheme(finishedTrip, 'admin', 'brasil'),        tripRepo.updateTripTheme],
  ])('blocks %s', async (_, action, write) => {
    await expect(action()).rejects.toBeInstanceOf(NotAllowedError);
    expect(write).not.toHaveBeenCalled();
  });
});

describe('on an open trip', () => {
  it('stamps the proposer on a new activity', async () => {
    await proposeActivity(openTrip, ana, { title: 'Kayak' });
    expect(activityRepo.addActivity).toHaveBeenCalledWith('open', expect.objectContaining({
      title: 'Kayak', proposer: expect.objectContaining({ uid: 'ana' }), votes: {},
    }));
  });

  it("does not let a member delete someone else's activity", async () => {
    await expect(deleteActivity(openTrip, { id: 'a1', proposer: { uid: 'admin' } }, 'ana')).rejects.toBeInstanceOf(NotAllowedError);
    await deleteActivity(openTrip, { id: 'a2', proposer: { uid: 'ana' } }, 'ana');
    expect(activityRepo.removeActivity).toHaveBeenCalledWith('open', 'a2');
  });

  it('lets only the admin change dates, and never to the past', async () => {
    await expect(changeTripDates(openTrip, 'ana', daysFromNow(1), daysFromNow(2))).rejects.toBeInstanceOf(NotAllowedError);
    await expect(changeTripDates(openTrip, 'admin', daysFromNow(-3), daysFromNow(2))).rejects.toThrow(/anterior a hoy/);
    await expect(changeTripDates(openTrip, 'admin', daysFromNow(1), daysFromNow(2))).resolves.toMatchObject({ startDate: daysFromNow(1) });
  });

  it('saves the dates and moves the activities together', async () => {
    activityRepo.getActivities.mockResolvedValueOnce([
      { id: 'first', day: isoFromNow(5) },
      { id: 'last',  day: isoFromNow(9) },
    ]);
    await changeTripDates(openTrip, 'admin', daysFromNow(7), daysFromNow(9));
    expect(tripRepo.applyTripDateChange).toHaveBeenCalledWith(
      'open', { startDate: daysFromNow(7), endDate: daysFromNow(9) }, { first: isoFromNow(7), last: '' }, [],
    );
  });

  it('asks for confirmation before finishing an ongoing trip early', async () => {
    const ongoingTrip = { ...openTrip, startDate: daysFromNow(-3), endDate: daysFromNow(3) };
    activityRepo.getActivities.mockResolvedValue([{ id: 'later', day: isoFromNow(1) }, { id: 'someday', day: '' }]);
    await expect(changeTripDates(ongoingTrip, 'admin', daysFromNow(-3), daysFromNow(-1))).rejects.toThrow(/Confirmá/);
    expect(tripRepo.applyTripDateChange).not.toHaveBeenCalled();
    await changeTripDates(ongoingTrip, 'admin', daysFromNow(-3), daysFromNow(-1), { confirmFinish: true });
    expect(tripRepo.applyTripDateChange).toHaveBeenCalledWith('open', expect.anything(), {}, ['later', 'someday']);
    activityRepo.getActivities.mockResolvedValue([]);
  });

  it('lets the admin remove a member but not a member remove the admin', async () => {
    await expect(removeMember(openTrip, 'ana', 'admin')).rejects.toBeInstanceOf(NotAllowedError);
    const updated = await removeMember(openTrip, admin.uid, 'ana');
    expect(updated.members).not.toHaveProperty('ana');
  });

  it('lets the proposer edit their activity, keeping votes and proposer', async () => {
    const mine = { id: 'a1', title: 'Kayak', proposer: { uid: 'ana' }, votes: { admin: true } };
    const updated = await editActivity(openTrip, mine, 'ana', { title: 'Kayak doble', votes: {}, proposer: { uid: 'x' } });
    expect(activityRepo.updateActivity).toHaveBeenCalledWith('open', 'a1', { title: 'Kayak doble' });
    expect(updated).toMatchObject({ title: 'Kayak doble', votes: { admin: true }, proposer: { uid: 'ana' } });
  });

  it("does not let a member edit someone else's activity, but lets the admin", async () => {
    const theirs = { id: 'a1', title: 'Kayak', proposer: { uid: 'admin' } };
    await expect(editActivity(openTrip, theirs, 'ana', { title: 'X' })).rejects.toBeInstanceOf(NotAllowedError);
    await expect(editActivity(openTrip, { ...theirs, proposer: { uid: 'ana' } }, 'admin', { title: 'X' })).resolves.toMatchObject({ title: 'X' });
  });

  it('rejects an empty title when editing or proposing', async () => {
    await expect(editActivity(openTrip, { id: 'a1', title: 'K', proposer: { uid: 'ana' } }, 'ana', { title: ' ' })).rejects.toThrow(/título/);
    await expect(proposeActivity(openTrip, ana, { title: '' })).rejects.toThrow(/título/);
    expect(activityRepo.updateActivity).not.toHaveBeenCalled();
    expect(activityRepo.addActivity).not.toHaveBeenCalled();
  });

  it('lets the admin leave and hands the role to the longest-standing member', async () => {
    const trip = { ...openTrip, members: {
      admin: { role: 'admin',  joinedAt: new Date(2026, 0, 1) },
      leo:   { role: 'member', joinedAt: new Date(2026, 0, 9) },
      ana:   { role: 'member', joinedAt: new Date(2026, 0, 3) },
    } };
    await leaveTrip(trip, 'admin');
    expect(tripRepo.removeTripMember).toHaveBeenCalledWith('open', 'admin', 'ana');
  });

  it('does not promote anyone when a regular member leaves', async () => {
    await leaveTrip(openTrip, 'ana');
    expect(tripRepo.removeTripMember).toHaveBeenCalledWith('open', 'ana', null);
  });

  it('lets an admin make a member admin, but not a member', async () => {
    await expect(makeAdmin(openTrip, 'ana', 'ana')).rejects.toBeInstanceOf(NotAllowedError);
    const updated = await makeAdmin(openTrip, 'admin', 'ana');
    expect(tripRepo.setMemberRole).toHaveBeenCalledWith('open', 'ana', 'admin');
    expect(updated.members.ana.role).toBe('admin');
  });

  it('lets only the admin pick the trip theme, and only an existing one', async () => {
    await expect(setTripTheme(openTrip, 'ana', 'brasil')).rejects.toBeInstanceOf(NotAllowedError);
    await expect(setTripTheme(openTrip, 'admin', 'narnia')).rejects.toThrow(/no existe/);
    await expect(setTripTheme(openTrip, 'admin', 'brasil')).resolves.toMatchObject({ theme: 'brasil' });
    expect(tripRepo.updateTripTheme).toHaveBeenCalledTimes(1);
  });
});
