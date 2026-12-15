import { replaceInviteCode } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

// RF-04.12 / RN-09: the old code and its link stop working.
export async function regenerateInviteCode(trip, uid) {
  ensure(tripPermissions(trip, uid).canRegenerateInvite, 'Solo un admin puede generar un código nuevo.');
  const inviteCode = await replaceInviteCode(trip.id, trip.inviteCode);
  return { ...trip, inviteCode };
}
