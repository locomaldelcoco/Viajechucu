// A trip's color theme. The admin picks it and the whole group sees the trip with it.
export const DEFAULT_THEME = 'original';
export const THEME_IDS = ['original', 'argentina', 'brasil', 'mexico', 'japon', 'italia'];

export function isValidTheme(id) {
  return THEME_IDS.includes(id);
}

export function tripTheme(trip) {
  return isValidTheme(trip?.theme) ? trip.theme : DEFAULT_THEME;
}
