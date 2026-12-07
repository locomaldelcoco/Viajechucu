import { isAdmin, isFinished, isMember, memberCount } from './trip';

export const LEAVE_BLOCK = {
  NOT_MEMBER: 'not-member',
  FINISHED:   'finished',
  ONLY_ADMIN: 'only-admin',
};

export function leaveBlockReason(trip, uid, today = new Date()) {
  if (!isMember(trip, uid))   return LEAVE_BLOCK.NOT_MEMBER;
  if (isFinished(trip, today)) return LEAVE_BLOCK.FINISHED;
  // Until admin transfer exists (RF-04.9), the admin stays while others remain.
  if (isAdmin(trip, uid) && memberCount(trip) > 1) return LEAVE_BLOCK.ONLY_ADMIN;
  return null;
}

// What a user may do on a trip. A finished trip is read-only for everyone (RN-04).
export function tripPermissions(trip, uid, today = new Date()) {
  const member = isMember(trip, uid);
  const admin  = isAdmin(trip, uid);
  const open   = member && !isFinished(trip, today);
  const ownsOrAdmin = activity => admin || activity?.proposer?.uid === uid;

  return {
    canView:           member,
    canPropose:        open,
    canVote:           open,
    canRsvp:           open,
    canShareInvite:    open,
    canEditTripInfo:   open && admin,
    canRemoveMember:   memberUid => open && admin && memberUid !== uid && isMember(trip, memberUid),
    canEditActivity:   activity => open && ownsOrAdmin(activity),
    canDeleteActivity: activity => open && ownsOrAdmin(activity),
    canLeave:          leaveBlockReason(trip, uid, today) === null,
  };
}
