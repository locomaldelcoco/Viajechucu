const _MONTH_IDX = {ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,oct:9,nov:10,dic:11};

const DEFAULT_TRIP_LENGTH_DAYS = 7;
export const MAX_TRIP_DAYS = 30;
const DAY_MS = 86400000;

// Trip dates are stored as "10 ene 2027".
export function parseTripDate(str) {
  if (!str) return null;
  const p = str.toLowerCase().split(' ');
  if (p.length < 3) return null;
  return new Date(+p[2], _MONTH_IDX[p[1]], +p[0]);
}

export function isoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

export function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function daysBetween(from, to) {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);
}

export function shiftIsoDay(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y, m - 1, d + days));
}

// RN-16
export function validateTripLength(start, end) {
  return daysBetween(start, end) + 1 > MAX_TRIP_DAYS
    ? `Actualmente un viaje puede durar como máximo ${MAX_TRIP_DAYS} días.`
    : null;
}

// Returns null when the trip has no start date. A missing end date means a one-week trip.
export function tripRange(startDate, endDate) {
  const start = parseTripDate(startDate);
  if (!start) return null;
  const end = parseTripDate(endDate)
    || new Date(start.getFullYear(), start.getMonth(), start.getDate() + DEFAULT_TRIP_LENGTH_DAYS - 1);
  return { start, end };
}

// RN-11: dates are optional, but chosen dates cannot be in the past. Returns an error message or null.
export function validateTripDates(startDate, endDate, today = new Date()) {
  if (!startDate && !endDate) return null;
  const valid = d => d && !isNaN(d);
  const start = parseTripDate(startDate);
  const end   = parseTripDate(endDate);
  if (!valid(start)) return 'Elegí la fecha de salida.';
  if (endDate && !valid(end)) return 'La fecha de regreso no es válida.';
  if (start < startOfDay(today)) return 'La fecha de salida no puede ser anterior a hoy.';
  if (end && end < start) return 'La fecha de regreso no puede ser anterior a la de salida.';
  return end ? validateTripLength(start, end) : null;
}

export function getTripDays(startDate, endDate) {
  const range = tripRange(startDate, endDate);
  if (!range) return [];
  const days = [];
  const cur = new Date(range.start);
  while (cur <= range.end && days.length < MAX_TRIP_DAYS) { days.push(isoDate(new Date(cur))); cur.setDate(cur.getDate()+1); }
  return days;
}
