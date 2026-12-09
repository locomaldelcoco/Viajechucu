import { describe, it, expect } from 'vitest';
import { planDateChange } from './tripDateChange';
import { validateTripDates } from './tripDates';

// Bariloche, 15 al 20 dic 2026, as agreed in the requirements discussion.
const bariloche = { name: 'Bariloche', startDate: '15 dic 2026', endDate: '20 dic 2026' };
const catedral  = { id: 'catedral', day: '2026-12-16' };
const kayak     = { id: 'kayak',    day: '2026-12-18' };
const choco     = { id: 'choco',    day: '2026-12-20' };
const asado     = { id: 'asado',    day: '' };
const activities = [catedral, kayak, choco, asado];

const planned  = new Date(2026, 11, 9);
const ongoing  = new Date(2026, 11, 17);
const finished = new Date(2026, 11, 21);

const ids     = list => list.map(a => a.id);
const movedTo = plan => Object.fromEntries(plan.moved.map(m => [m.activity.id, m.day]));

describe('planDateChange — planned trip', () => {
  it('case 1: postponing a week moves every activity with the trip', () => {
    const plan = planDateChange(bariloche, activities, '22 dic 2026', '27 dic 2026', planned);
    expect(plan.shiftDays).toBe(7);
    expect(movedTo(plan)).toEqual({ catedral: '2026-12-23', kayak: '2026-12-25', choco: '2026-12-27' });
    expect(plan.unscheduled).toEqual([]);
    expect(plan.deleted).toEqual([]);
  });

  it('case 2: shortening leaves the activities outside without a day', () => {
    const plan = planDateChange(bariloche, activities, '15 dic 2026', '18 dic 2026', planned);
    expect(plan.shiftDays).toBe(0);
    expect(plan.moved).toEqual([]);
    expect(ids(plan.unscheduled)).toEqual(['choco']);
  });

  it('case 3: postponing and shortening moves first, then unschedules what falls outside', () => {
    const plan = planDateChange(bariloche, activities, '22 dic 2026', '25 dic 2026', planned);
    expect(movedTo(plan)).toEqual({ catedral: '2026-12-23', kayak: '2026-12-25' });
    expect(ids(plan.unscheduled)).toEqual(['choco']);
  });

  it('leaves unscheduled activities alone', () => {
    const plan = planDateChange(bariloche, activities, '22 dic 2026', '27 dic 2026', planned);
    expect(ids(plan.unscheduled)).not.toContain('asado');
    expect(plan.moved.map(m => m.activity.id)).not.toContain('asado');
  });

  it('sets dates on an undated trip without moving anything', () => {
    const plan = planDateChange({ startDate: '', endDate: '' }, [asado], '22 dic 2026', '27 dic 2026', planned);
    expect(plan).toMatchObject({ shiftDays: 0, moved: [], unscheduled: [], deleted: [] });
  });

  it('rejects past dates (RN-11)', () => {
    expect(planDateChange(bariloche, activities, '8 dic 2026', '12 dic 2026', planned).error).toMatch(/anterior a hoy/);
  });

  it('case 6: rejects a trip longer than 30 days (RN-16)', () => {
    expect(planDateChange(bariloche, activities, '15 dic 2026', '20 ene 2027', planned).error)
      .toBe('Actualmente un viaje puede durar como máximo 30 días.');
    expect(planDateChange(bariloche, activities, '15 dic 2026', '13 ene 2027', planned).error).toBeUndefined();
  });

  it('case 7: removing the dates unschedules every activity (RN-17)', () => {
    const plan = planDateChange(bariloche, activities, '', '', planned);
    expect(plan.removesDates).toBe(true);
    expect(ids(plan.unscheduled)).toEqual(['catedral', 'kayak', 'choco']);
    expect(plan.deleted).toEqual([]);
  });
});

describe('planDateChange — ongoing trip (case 4, today 17 dic)', () => {
  it('keeps the start fixed (RN-14)', () => {
    expect(planDateChange(bariloche, activities, '16 dic 2026', '20 dic 2026', ongoing).error).toMatch(/salida de un viaje en curso/);
  });

  it('extends the trip', () => {
    const plan = planDateChange(bariloche, activities, '15 dic 2026', '22 dic 2026', ongoing);
    expect(plan).toMatchObject({ finishesNow: false, moved: [], unscheduled: [], deleted: [] });
  });

  it('ends it early on a later day, unscheduling what falls outside', () => {
    const plan = planDateChange(bariloche, activities, '15 dic 2026', '18 dic 2026', ongoing);
    expect(plan.finishesNow).toBe(false);
    expect(ids(plan.unscheduled)).toEqual(['choco']);
  });

  it('can end today without finishing yet', () => {
    expect(planDateChange(bariloche, activities, '15 dic 2026', '17 dic 2026', ongoing).finishesNow).toBe(false);
  });

  it('finishes now when the end goes before today, deleting what never happened (RN-15)', () => {
    const plan = planDateChange(bariloche, activities, '15 dic 2026', '16 dic 2026', ongoing);
    expect(plan.finishesNow).toBe(true);
    expect(ids(plan.deleted)).toEqual(['kayak', 'choco', 'asado']);
    expect(plan.unscheduled).toEqual([]);
  });

  it('cannot end before it started, nor remove its dates', () => {
    expect(planDateChange(bariloche, activities, '15 dic 2026', '14 dic 2026', ongoing).error).toMatch(/anterior a la de salida/);
    expect(planDateChange(bariloche, activities, '', '', ongoing).error).toMatch(/no se pueden quitar/);
  });
});

describe('planDateChange — finished trip (case 5)', () => {
  it('cannot change at all', () => {
    expect(planDateChange(bariloche, activities, '15 dic 2026', '22 dic 2026', finished).error).toMatch(/ya finalizó/);
  });
});

describe('validateTripDates length (RN-16)', () => {
  it('rejects more than 30 days when creating a trip', () => {
    expect(validateTripDates('15 dic 2026', '20 ene 2027', planned)).toMatch(/30 días/);
  });
});
