import { describe, it, expect } from 'vitest';
import { tripPermissions, leaveBlockReason, LEAVE_BLOCK } from './permissions';

const today = new Date(2027, 0, 12); // 12 ene 2027

const DATES = {
  planned:  ['20 ene 2027', '25 ene 2027'],
  ongoing:  ['10 ene 2027', '15 ene 2027'],
  finished: ['1 ene 2027',  '5 ene 2027'],
};

const trip = (status, members = { admin: { role: 'admin' }, ana: { role: 'member' }, leo: { role: 'member' } }) =>
  ({ id: 't', startDate: DATES[status][0], endDate: DATES[status][1], members });

const anasActivity = { proposer: { uid: 'ana' } };
const leosActivity = { proposer: { uid: 'leo' } };

describe('tripPermissions on an open trip', () => {
  for (const status of ['planned', 'ongoing']) {
    describe(status, () => {
      it('lets any member propose, vote, confirm attendance and share the invite', () => {
        const p = tripPermissions(trip(status), 'ana', today);
        expect(p).toMatchObject({ canView: true, canPropose: true, canVote: true, canRsvp: true, canShareInvite: true });
      });

      it('lets a member edit and delete only their own activities', () => {
        const p = tripPermissions(trip(status), 'ana', today);
        expect(p.canEditActivity(anasActivity)).toBe(true);
        expect(p.canDeleteActivity(anasActivity)).toBe(true);
        expect(p.canEditActivity(leosActivity)).toBe(false);
        expect(p.canDeleteActivity(leosActivity)).toBe(false);
      });

      it('lets the admin edit any activity and the trip info', () => {
        const p = tripPermissions(trip(status), 'admin', today);
        expect(p.canEditActivity(leosActivity)).toBe(true);
        expect(p.canDeleteActivity(leosActivity)).toBe(true);
        expect(p.canEditTripInfo).toBe(true);
      });

      it('lets only the admin remove other members', () => {
        expect(tripPermissions(trip(status), 'admin', today).canRemoveMember('ana')).toBe(true);
        expect(tripPermissions(trip(status), 'admin', today).canRemoveMember('admin')).toBe(false);
        expect(tripPermissions(trip(status), 'admin', today).canRemoveMember('stranger')).toBe(false);
        expect(tripPermissions(trip(status), 'ana', today).canRemoveMember('leo')).toBe(false);
        expect(tripPermissions(trip(status), 'ana', today).canEditTripInfo).toBe(false);
      });
    });
  }
});

describe('canMakeAdmin', () => {
  const t = trip('planned', { admin: { role: 'admin' }, ana: { role: 'member' }, co: { role: 'admin' } });

  it('lets an admin promote a member', () => {
    expect(tripPermissions(t, 'admin', today).canMakeAdmin('ana')).toBe(true);
  });

  it('does not promote someone who is already admin, oneself or a stranger', () => {
    const p = tripPermissions(t, 'admin', today);
    expect(p.canMakeAdmin('co')).toBe(false);
    expect(p.canMakeAdmin('admin')).toBe(false);
    expect(p.canMakeAdmin('stranger')).toBe(false);
  });

  it('does not let a member promote anyone', () => {
    expect(tripPermissions(t, 'ana', today).canMakeAdmin('ana')).toBe(false);
  });

  it('is not allowed on a finished trip', () => {
    expect(tripPermissions(trip('finished', t.members), 'admin', today).canMakeAdmin('ana')).toBe(false);
  });
});

describe('canRevokeAdmin (RF-04.10)', () => {
  const t = trip('planned', { admin: { role: 'admin' }, ana: { role: 'member' }, co: { role: 'admin' } });

  it('lets an admin take the role from another admin', () => {
    expect(tripPermissions(t, 'admin', today).canRevokeAdmin('co')).toBe(true);
  });

  it('does not apply to plain members, oneself or strangers', () => {
    const p = tripPermissions(t, 'admin', today);
    expect(p.canRevokeAdmin('ana')).toBe(false);
    expect(p.canRevokeAdmin('admin')).toBe(false);
    expect(p.canRevokeAdmin('stranger')).toBe(false);
  });

  it('never leaves the trip without an admin (RN-05)', () => {
    const solo = trip('planned', { admin: { role: 'admin' }, ana: { role: 'member' } });
    expect(tripPermissions(solo, 'admin', today).canRevokeAdmin('admin')).toBe(false);
  });

  it('does not let a member revoke anyone, nor anyone on a finished trip', () => {
    expect(tripPermissions(t, 'ana', today).canRevokeAdmin('co')).toBe(false);
    expect(tripPermissions(trip('finished', t.members), 'admin', today).canRevokeAdmin('co')).toBe(false);
  });
});

describe('canRegenerateInvite (RF-04.12)', () => {
  it('is only for admins of an open trip', () => {
    expect(tripPermissions(trip('ongoing'), 'admin', today).canRegenerateInvite).toBe(true);
    expect(tripPermissions(trip('ongoing'), 'ana', today).canRegenerateInvite).toBe(false);
    expect(tripPermissions(trip('finished'), 'admin', today).canRegenerateInvite).toBe(false);
  });
});

describe('tripPermissions on a finished trip (RN-04)', () => {
  it('is read-only, even for the admin', () => {
    for (const uid of ['admin', 'ana']) {
      const p = tripPermissions(trip('finished'), uid, today);
      expect(p.canView).toBe(true);
      expect(p).toMatchObject({
        canPropose: false, canVote: false, canRsvp: false, canShareInvite: false,
        canEditTripInfo: false, canLeave: false,
      });
      expect(p.canEditActivity(anasActivity)).toBe(false);
      expect(p.canDeleteActivity(anasActivity)).toBe(false);
      expect(p.canRemoveMember('leo')).toBe(false);
    }
  });
});

describe('tripPermissions for someone outside the trip', () => {
  it('allows nothing', () => {
    const p = tripPermissions(trip('planned'), 'stranger', today);
    expect(p).toMatchObject({ canView: false, canPropose: false, canVote: false, canLeave: false });
    expect(p.canEditActivity({ proposer: { uid: 'stranger' } })).toBe(false);
  });
});

describe('leaveBlockReason', () => {
  it('lets a member leave an open trip', () => {
    expect(leaveBlockReason(trip('planned'), 'ana', today)).toBeNull();
  });

  it('lets the admin leave when alone', () => {
    expect(leaveBlockReason(trip('planned', { admin: { role: 'admin' } }), 'admin', today)).toBeNull();
  });

  it('lets the admin leave even while others remain (RF-04.5)', () => {
    expect(leaveBlockReason(trip('planned'), 'admin', today)).toBeNull();
  });

  it('blocks leaving a finished trip', () => {
    expect(leaveBlockReason(trip('finished'), 'ana', today)).toBe(LEAVE_BLOCK.FINISHED);
  });

  it('blocks someone who is not a member', () => {
    expect(leaveBlockReason(trip('planned'), 'stranger', today)).toBe(LEAVE_BLOCK.NOT_MEMBER);
  });
});
