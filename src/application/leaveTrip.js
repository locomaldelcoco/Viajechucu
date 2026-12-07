import { deleteTrip, removeTripMember } from '../data/tripRepository';
import { getCurrentTripId, setCurrentTripId } from '../data/userRepository';
import { canLeave, memberCount } from '../domain/trip';

export async function leaveTrip(trip, uid) {
  if (!canLeave(trip, uid)) throw new Error('Sos el admin. Pedile a otro miembro que asuma el rol antes de salir.');

  if (memberCount(trip) <= 1) await deleteTrip(trip.id);
  else                        await removeTripMember(trip.id, uid);

  if (await getCurrentTripId(uid) === trip.id) await setCurrentTripId(uid, null);
}
