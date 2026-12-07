import { deleteTrip, removeTripMember } from '../data/tripRepository';
import { getCurrentTripId, setCurrentTripId } from '../data/userRepository';
import { leaveBlockReason, LEAVE_BLOCK } from '../domain/permissions';
import { memberCount } from '../domain/trip';
import { ensure } from './guard';

export const LEAVE_BLOCK_MESSAGE = {
  [LEAVE_BLOCK.NOT_MEMBER]: 'No sos miembro de este viaje.',
  [LEAVE_BLOCK.FINISHED]:   'El viaje ya finalizó. Queda en tu historial y no se puede abandonar.',
  [LEAVE_BLOCK.ONLY_ADMIN]: 'Sos el admin. Pedile a otro miembro que asuma el rol antes de salir.',
};

export async function leaveTrip(trip, uid) {
  const reason = leaveBlockReason(trip, uid);
  ensure(!reason, LEAVE_BLOCK_MESSAGE[reason]);

  if (memberCount(trip) <= 1) await deleteTrip(trip.id);
  else                        await removeTripMember(trip.id, uid);

  if (await getCurrentTripId(uid) === trip.id) await setCurrentTripId(uid, null);
}
