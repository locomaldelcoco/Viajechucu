import { addMemberByInviteCode } from '../data/tripRepository';
import { setCurrentTripId } from '../data/userRepository';

export async function joinTrip(code, user) {
  const tripId = await addMemberByInviteCode(code, user);
  await setCurrentTripId(user.uid, tripId);
  return tripId;
}
