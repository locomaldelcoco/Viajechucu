import { insertTrip } from '../data/tripRepository';
import { setCurrentTripId } from '../data/userRepository';
import { validateTripDates } from '../domain/tripDates';
import { ensure } from './guard';

export async function createTrip(data, user) {
  const dateError = validateTripDates(data.startDate, data.endDate);
  ensure(!dateError, dateError);
  const tripId = await insertTrip(data, user);
  await setCurrentTripId(user.uid, tripId);
  return tripId;
}
