import { insertTrip } from '../data/tripRepository';
import { setCurrentTripId } from '../data/userRepository';

export async function createTrip(data, user) {
  const tripId = await insertTrip(data, user);
  await setCurrentTripId(user.uid, tripId);
  return tripId;
}
