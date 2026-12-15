import { tripRange, startOfDay } from './tripDates';

export const TRIP_STATUS = {
  PLANNED:  'planned',
  ONGOING:  'ongoing',
  FINISHED: 'finished',
};

// RN-02
export function tripStatus(trip, today = new Date()) {
  const range = tripRange(trip.startDate, trip.endDate);
  if (!range) return TRIP_STATUS.PLANNED;
  const day = startOfDay(today);
  if (day < range.start) return TRIP_STATUS.PLANNED;
  if (day > range.end)   return TRIP_STATUS.FINISHED;
  return TRIP_STATUS.ONGOING;
}

// RF-02.6: the name is required. A trip without a destination uses its name, as when it is created.
// Returns { error } or the cleaned { name, destination }.
export function normalizeTripInfo({ name, destination }) {
  const cleanName = (name || '').trim();
  if (!cleanName) return { error: 'Ponele un nombre al viaje.' };
  return { name: cleanName, destination: (destination || '').trim() || cleanName };
}

export function memberCount(trip) {
  return Object.keys(trip?.members || {}).length;
}

export function isMember(trip, uid) {
  return !!trip?.members?.[uid];
}

export function isAdmin(trip, uid) {
  return trip?.members?.[uid]?.role === 'admin';
}

export function isFinished(trip, today = new Date()) {
  return tripStatus(trip, today) === TRIP_STATUS.FINISHED;
}

// RN-05 / RN-06: when the last admin leaves, the longest-standing remaining member becomes admin.
// Returns that member's uid, or null when no hand-over is needed.
export function nextAdminAfterLeave(trip, leavingUid) {
  const remaining = Object.entries(trip?.members || {}).filter(([uid]) => uid !== leavingUid);
  if (!remaining.length) return null;
  if (remaining.some(([, m]) => m.role === 'admin')) return null;
  const joined = m => m.joinedAt?.getTime() ?? Infinity;
  remaining.sort(([ua, a], [ub, b]) => (joined(a) - joined(b)) || ua.localeCompare(ub));
  return remaining[0][0];
}

const startTime   = trip => tripRange(trip.startDate, trip.endDate)?.start.getTime() ?? Infinity;
const endTime     = trip => tripRange(trip.startDate, trip.endDate)?.end.getTime() ?? -Infinity;
const createdTime = trip => trip.createdAt?.getTime() ?? 0;

export function groupTripsByStatus(trips, today = new Date()) {
  const groups = { ongoing: [], planned: [], finished: [] };
  for (const trip of trips) groups[tripStatus(trip, today)].push(trip);
  groups.ongoing.sort((a, b) => startTime(a) - startTime(b));
  // Undated trips have an infinite start, so they sort after dated ones, newest first.
  groups.planned.sort((a, b) => (startTime(a) - startTime(b)) || (createdTime(b) - createdTime(a)));
  groups.finished.sort((a, b) => endTime(b) - endTime(a));
  return groups;
}

// RN-03
export function pickCurrentTrip(trips, preferredId, today = new Date()) {
  if (!trips.length) return null;
  const preferred = trips.find(t => t.id === preferredId);
  if (preferred) return preferred;
  const { ongoing, planned } = groupTripsByStatus(trips, today);
  if (ongoing.length) return ongoing[0];
  if (planned.length) return planned[0];
  return [...trips].sort((a, b) => createdTime(b) - createdTime(a))[0];
}
