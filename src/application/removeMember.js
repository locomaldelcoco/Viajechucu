import { removeTripMember } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

export async function removeMember(trip, adminUid, memberUid) {
  ensure(tripPermissions(trip, adminUid).canRemoveMember(memberUid), 'No podés eliminar a este miembro.');
  await removeTripMember(trip.id, memberUid);
  const members = { ...trip.members };
  delete members[memberUid];
  return { ...trip, members, memberIds: (trip.memberIds || []).filter(id => id !== memberUid) };
}
