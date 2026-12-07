import { describe, it, expect } from 'vitest';
import { validateActivity, pickEditableFields } from './activity';

const trip = { startDate: '10 ene 2027', endDate: '12 ene 2027' };

describe('validateActivity', () => {
  it('requires a title', () => {
    expect(validateActivity({ title: '  ' }, trip)).toMatch(/título/);
  });

  it('accepts an activity without a day', () => {
    expect(validateActivity({ title: 'Kayak', day: '' }, trip)).toBeNull();
  });

  it('accepts a day inside the trip', () => {
    expect(validateActivity({ title: 'Kayak', day: '2027-01-12' }, trip)).toBeNull();
  });

  it('rejects a day outside the trip', () => {
    expect(validateActivity({ title: 'Kayak', day: '2027-01-13' }, trip)).toMatch(/fechas del viaje/);
  });
});

describe('pickEditableFields', () => {
  it('keeps only the fields a user may change', () => {
    const picked = pickEditableFields({ title: 'A', time: '10:00', votes: { x: true }, proposer: { uid: 'x' }, rsvp: {} });
    expect(picked).toEqual({ title: 'A', time: '10:00' });
  });
});
