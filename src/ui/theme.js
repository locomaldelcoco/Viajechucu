// Theme colors live in CSS variables so a trip's theme can recolor the whole app at once.
// ORIGINAL_THEME is the default; the variables are declared in GlobalStyles.
export const ORIGINAL_THEME = {
  primary:     '#1565C0',
  primaryDeep: '#0D47A1',
  primarySoft: '#E2F2FA',
  primaryInk:  '#2C6E8C',
  accent:      '#FF6B35',
  accentSoft:  '#FFE9DE',
  accentInk:   '#B5441A',
};

export const themeVar = token => `--theme-${token}`;

const themed = Object.fromEntries(Object.keys(ORIGINAL_THEME).map(token => [token, `var(${themeVar(token)})`]));

export const PAL = {
  ...themed,
  // Fixed colors: neutrals, and colors whose meaning must not change with the theme.
  bg: '#FAF8F4',
  ink: '#121826',
  inkSoft: '#5A6476',
  line: '#E6E2DA',
  white: '#FFFFFF',
  green: '#2E9E6A',
  greenSoft: '#E2F4EA',
  yellow: '#F4B941',
  yellowSoft: '#FBEFD0',
  red: '#D94B4B',
  redSoft: '#FBE5E5',
};

// Avatar colors identify people, so they stay the same in every theme.
export const PEOPLE_COLORS = ['#FF6B35', '#1FA2D8', '#F4B941', '#2E9E6A', '#9C6FDE', '#E94B7D'];

// Transparent version of any color, theme variables included.
export const alpha = (color, percent) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;

export const FONT = `'Inter', 'Roboto', system-ui, sans-serif`;
