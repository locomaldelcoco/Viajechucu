import { describe, it, expect } from 'vitest';
import { tripStatus, pickCurrentTrip, groupTripsByStatus, isAdmin, memberCount, nextAdminAfterLeave, normalizeTripInfo } from './trip';
import { getTripDays, validateTripDates } from './tripDates';

const today = new Date(2027, 0, 12); // 12 ene 2027

const trip = (id, startDate = '', endDate = '', extra = {}) => ({ id, startDate, endDate, members: {}, ...extra });

describe('tripStatus (RN-02)', () => {
  it('is planned when the trip has no dates', () => {
    expect(tripStatus(trip('a'), today)).toBe('planned');
  });

  it('is planned before the start date', () => {
    expect(tripStatus(trip('a', '13 ene 2027', '15 ene 2027'), today)).toBe('planned');
  });

  it('is ongoing on the first and last day', () => {
    expect(tripStatus(trip('a', '12 ene 2027', '15 ene 2027'), today)).toBe('ongoing');
    expect(tripStatus(trip('a', '8 ene 2027', '12 ene 2027'), today)).toBe('ongoing');
  });

  it('ignores the time of day', () => {
    const evening = new Date(2027, 0, 12, 23, 30);
    expect(tripStatus(trip('a', '8 ene 2027', '12 ene 2027'), evening)).toBe('ongoing');
  });

  it('is finished after the end date', () => {
    expect(tripStatus(trip('a', '1 ene 2027', '11 ene 2027'), today)).toBe('finished');
  });

  it('treats a missing end date as a one-week trip', () => {
    expect(tripStatus(trip('a', '6 ene 2027'), today)).toBe('ongoing');
    expect(tripStatus(trip('a', '5 ene 2027'), today)).toBe('finished');
  });
});

describe('pickCurrentTrip (RN-03)', () => {
  const ongoing  = trip('ongoing',  '10 ene 2027', '14 ene 2027');
  const soon     = trip('soon',     '20 ene 2027', '25 ene 2027');
  const later    = trip('later',    '1 mar 2027',  '5 mar 2027');
  const undated  = trip('undated');
  const oldTrip  = trip('old',      '1 dic 2026',  '5 dic 2026', { createdAt: new Date(2026, 10, 1) });
  const olderTrip = trip('older',   '1 oct 2026',  '5 oct 2026', { createdAt: new Date(2026, 8, 1) });

  it('returns null when there are no trips', () => {
    expect(pickCurrentTrip([], null, today)).toBeNull();
  });

  it('respects the trip the user chose', () => {
    expect(pickCurrentTrip([ongoing, later], 'later', today).id).toBe('later');
  });

  it('ignores a chosen trip the user no longer belongs to', () => {
    expect(pickCurrentTrip([ongoing], 'gone', today).id).toBe('ongoing');
  });

  it('prefers an ongoing trip', () => {
    expect(pickCurrentTrip([later, ongoing, soon], null, today).id).toBe('ongoing');
  });

  it('then the planned trip that starts first, before undated ones', () => {
    expect(pickCurrentTrip([undated, later, soon], null, today).id).toBe('soon');
  });

  it('then the most recently created trip', () => {
    expect(pickCurrentTrip([olderTrip, oldTrip], null, today).id).toBe('old');
  });
});

describe('groupTripsByStatus', () => {
  it('groups trips and sorts history from most recent', () => {
    const groups = groupTripsByStatus([
      trip('dec', '1 dic 2026', '5 dic 2026'),
      trip('now', '10 ene 2027', '14 ene 2027'),
      trip('oct', '1 oct 2026', '5 oct 2026'),
      trip('mar', '1 mar 2027', '5 mar 2027'),
    ], today);
    expect(groups.ongoing.map(t => t.id)).toEqual(['now']);
    expect(groups.planned.map(t => t.id)).toEqual(['mar']);
    expect(groups.finished.map(t => t.id)).toEqual(['dec', 'oct']);
  });
});

describe('roles', () => {
  const t = trip('a', '', '', { members: { u1: { role: 'admin' }, u2: { role: 'member' } } });

  it('detects admins', () => {
    expect(isAdmin(t, 'u1')).toBe(true);
    expect(isAdmin(t, 'u2')).toBe(false);
    expect(isAdmin(t, 'stranger')).toBe(false);
  });

  it('counts members', () => {
    expect(memberCount(t)).toBe(2);
    expect(memberCount(null)).toBe(0);
  });

});

describe('nextAdminAfterLeave (RN-06)', () => {
  const day = d => new Date(2027, 0, d);

  it('needs no hand-over when a regular member leaves', () => {
    const t = { members: { admin: { role: 'admin' }, ana: { role: 'member' } } };
    expect(nextAdminAfterLeave(t, 'ana')).toBeNull();
  });

  it('needs no hand-over when another admin remains', () => {
    const t = { members: { admin: { role: 'admin' }, co: { role: 'admin' }, ana: { role: 'member' } } };
    expect(nextAdminAfterLeave(t, 'admin')).toBeNull();
  });

  it('needs no hand-over when nobody remains', () => {
    expect(nextAdminAfterLeave({ members: { admin: { role: 'admin' } } }, 'admin')).toBeNull();
  });

  it('picks the member who joined first', () => {
    const t = { members: {
      admin: { role: 'admin',  joinedAt: day(1) },
      leo:   { role: 'member', joinedAt: day(5) },
      ana:   { role: 'member', joinedAt: day(3) },
    } };
    expect(nextAdminAfterLeave(t, 'admin')).toBe('ana');
  });

  it('puts members without a join date last', () => {
    const t = { members: { admin: { role: 'admin' }, aaa: { role: 'member' }, zoe: { role: 'member', joinedAt: day(9) } } };
    expect(nextAdminAfterLeave(t, 'admin')).toBe('zoe');
  });
});

describe('validateTripDates (RN-11)', () => {
  it('accepts a trip without dates', () => {
    expect(validateTripDates('', '', today)).toBeNull();
  });

  it('accepts dates from today on', () => {
    expect(validateTripDates('12 ene 2027', '15 ene 2027', today)).toBeNull();
    expect(validateTripDates('20 ene 2027', '', today)).toBeNull();
  });

  it('rejects a start date in the past', () => {
    expect(validateTripDates('11 ene 2027', '15 ene 2027', today)).toMatch(/anterior a hoy/);
  });

  it('rejects an end date before the start', () => {
    expect(validateTripDates('20 ene 2027', '18 ene 2027', today)).toMatch(/anterior a la de salida/);
  });

  it('rejects an end date without a start, or a malformed date', () => {
    expect(validateTripDates('', '18 ene 2027', today)).toMatch(/fecha de salida/);
    expect(validateTripDates('20 xyz 2027', '', today)).toMatch(/fecha de salida/);
  });
});

describe('getTripDays', () => {
  it('lists every day of the trip', () => {
    expect(getTripDays('30 dic 2026', '2 ene 2027')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
  });

  it('returns no days for an undated trip', () => {
    expect(getTripDays('', '')).toEqual([]);
  });
});

describe('normalizeTripInfo (RF-02.6)', () => {
  it('requires a name', () => {
    expect(normalizeTripInfo({ name: '   ', destination: 'Salta' })).toEqual({ error: 'Ponele un nombre al viaje.' });
  });

  it('trims both fields', () => {
    expect(normalizeTripInfo({ name: ' Norte ', destination: ' Salta, Argentina ' }))
      .toEqual({ name: 'Norte', destination: 'Salta, Argentina' });
  });

  it('uses the name as destination when the destination is left empty', () => {
    expect(normalizeTripInfo({ name: 'Norte', destination: '' })).toEqual({ name: 'Norte', destination: 'Norte' });
  });
});
