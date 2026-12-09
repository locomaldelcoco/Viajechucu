import { ensureInviteIndexed, findTripsByMember } from '../data/tripRepository';
import { getCurrentTripId } from '../data/userRepository';
import { isFinished, pickCurrentTrip } from '../domain/trip';

export async function loadMyTrips(uid) {
  const [trips, preferredId] = await Promise.all([findTripsByMember(uid), getCurrentTripId(uid)]);
  // Not awaited: indexing old invite codes must never delay or break loading.
  trips.filter(t => !isFinished(t)).forEach(t => ensureInviteIndexed(t).catch(e => console.warn('No se pudo indexar la invitación:', e)));
  return { trips, currentTrip: pickCurrentTrip(trips, preferredId) };
}
