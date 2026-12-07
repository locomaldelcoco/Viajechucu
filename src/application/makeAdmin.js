import { setMemberRole } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

export async function makeAdmin(trip, adminUid, memberUid) {
  ensure(tripPermissions(trip, adminUid).canMakeAdmin(memberUid), 'No podés nombrar admin a este miembro.');
  await setMemberRole(trip.id, memberUid, 'admin');
  return { ...trip, members: { ...trip.members, [memberUid]: { ...trip.members[memberUid], role: 'admin' } } };
}
