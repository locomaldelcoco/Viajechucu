import { setMemberRole } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

// RF-04.10
export async function revokeAdmin(trip, adminUid, memberUid) {
  ensure(tripPermissions(trip, adminUid).canRevokeAdmin(memberUid), 'No podés quitarle el rol de admin a este miembro.');
  await setMemberRole(trip.id, memberUid, 'member');
  return { ...trip, members: { ...trip.members, [memberUid]: { ...trip.members[memberUid], role: 'member' } } };
}
