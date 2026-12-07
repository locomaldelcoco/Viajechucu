import { setCurrentTripId } from '../data/userRepository';

export function selectCurrentTrip(uid, tripId) {
  return setCurrentTripId(uid, tripId);
}
