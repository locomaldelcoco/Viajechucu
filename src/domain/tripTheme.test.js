import { describe, it, expect } from 'vitest';
import { tripTheme, isValidTheme } from './tripTheme';

describe('tripTheme', () => {
  it('uses the trip theme when it is a known one', () => {
    expect(tripTheme({ theme: 'japon' })).toBe('japon');
  });

  it('falls back to the original theme for missing or unknown themes', () => {
    expect(tripTheme({})).toBe('original');
    expect(tripTheme({ theme: 'narnia' })).toBe('original');
    expect(tripTheme(null)).toBe('original');
  });

  it('validates theme ids', () => {
    expect(isValidTheme('brasil')).toBe(true);
    expect(isValidTheme('Brasil')).toBe(false);
  });
});
