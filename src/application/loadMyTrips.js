import { findTripsByMember } from '../data/tripRepository';
import { getCurrentTripId } from '../data/userRepository';
import { pickCurrentTrip } from '../domain/trip';

export async function loadMyTrips(uid) {
  const [trips, preferredId] = await Promise.all([findTripsByMember(uid), getCurrentTripId(uid)]);
  return { trips, currentTrip: pickCurrentTrip(trips, preferredId) };
}
