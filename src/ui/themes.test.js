import { describe, it, expect } from 'vitest';
import { THEMES } from './themes';
import { ORIGINAL_THEME } from './theme';
import { THEME_IDS } from '../domain/tripTheme';

// WCAG 2 contrast ratio.
const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const WHITE = '#FFFFFF';

describe('themes', () => {
  it('defines every theme the domain allows, with every color the app uses', () => {
    expect(THEMES.map(t => t.id)).toEqual(THEME_IDS);
    for (const theme of THEMES) expect(Object.keys(theme.colors).sort()).toEqual(Object.keys(ORIGINAL_THEME).sort());
  });

  for (const { name, colors } of THEMES) {
    describe(name, () => {
      it('keeps white text readable on buttons and headers (WCAG AA, 4.5:1)', () => {
        expect(contrast(colors.primary, WHITE)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(colors.primaryDeep, WHITE)).toBeGreaterThanOrEqual(4.5);
      });

      it('keeps text readable on the soft backgrounds (4.5:1)', () => {
        expect(contrast(colors.primaryInk, colors.primarySoft)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(colors.accentInk, colors.accentSoft)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(colors.accentInk, WHITE)).toBeGreaterThanOrEqual(4.5);
      });

      // The original orange sits at 2.8:1 under white; no theme may be less readable than that.
      it('keeps the white icon on the accent button at least as readable as the original', () => {
        expect(contrast(colors.accent, WHITE)).toBeGreaterThanOrEqual(2.8);
      });
    });
  }
});
