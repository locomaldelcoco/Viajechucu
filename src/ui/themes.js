import { DEFAULT_THEME, THEME_IDS } from '../domain/tripTheme';
import { ORIGINAL_THEME, themeVar } from './theme';

// Flag colors are darkened where needed so white text on them stays readable (see themes.test.js).
const PALETTES = {
  original: { name: 'Original', flag: '🧭', colors: ORIGINAL_THEME },
  argentina: { name: 'Argentina', flag: '🇦🇷', colors: {
    primary: '#1F6FB2', primaryDeep: '#155A93', primarySoft: '#E3F0FA', primaryInk: '#1B5A8C',
    accent: '#C98307', accentSoft: '#FDF1D6', accentInk: '#7F5300',
  } },
  brasil: { name: 'Brasil', flag: '🇧🇷', colors: {
    primary: '#007A33', primaryDeep: '#005C26', primarySoft: '#E2F4E8', primaryInk: '#1F6B3A',
    accent: '#C98A00', accentSoft: '#FFF4C2', accentInk: '#735000',
  } },
  mexico: { name: 'México', flag: '🇲🇽', colors: {
    primary: '#006847', primaryDeep: '#004D35', primarySoft: '#E0F2EA', primaryInk: '#1A5C45',
    accent: '#CE1126', accentSoft: '#FDE4E7', accentInk: '#A10D1E',
  } },
  japon: { name: 'Japón', flag: '🇯🇵', colors: {
    primary: '#233E73', primaryDeep: '#182C55', primarySoft: '#E6EBF5', primaryInk: '#2B4372',
    accent: '#BC002D', accentSoft: '#FCE4EC', accentInk: '#9A0025',
  } },
  italia: { name: 'Italia', flag: '🇮🇹', colors: {
    primary: '#007A3D', primaryDeep: '#005C2E', primarySoft: '#E2F3E9', primaryInk: '#1F6A40',
    accent: '#CD212A', accentSoft: '#FCE5E6', accentInk: '#A3181F',
  } },
};

export const THEMES = THEME_IDS.map(id => ({ id, ...PALETTES[id] }));

export function themeById(id) {
  return THEMES.find(t => t.id === id) || THEMES.find(t => t.id === DEFAULT_THEME);
}

// Recolors the whole app by updating the CSS variables declared in GlobalStyles.
export function applyTheme(id) {
  const { colors } = themeById(id);
  const root = document.documentElement;
  for (const [token, value] of Object.entries(colors)) root.style.setProperty(themeVar(token), value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.primary);
}
