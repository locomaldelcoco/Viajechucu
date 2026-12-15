import { isAdmin, isFinished, isMember } from './trip';

export const LEAVE_BLOCK = {
  NOT_MEMBER: 'not-member',
  FINISHED:   'finished',
};

export function leaveBlockReason(trip, uid, today = new Date()) {
  if (!isMember(trip, uid))   return LEAVE_BLOCK.NOT_MEMBER;
  if (isFinished(trip, today)) return LEAVE_BLOCK.FINISHED;
  return null;
}

// What a user may do on a trip. A finished trip is read-only for everyone (RN-04).
export function tripPermissions(trip, uid, today = new Date()) {
  const member = isMember(trip, uid);
  const admin  = isAdmin(trip, uid);
  const open   = member && !isFinished(trip, today);
  const ownsOrAdmin = activity => admin || activity?.proposer?.uid === uid;
  const manages = memberUid => open && admin && memberUid !== uid && isMember(trip, memberUid);

  return {
    canView:           member,
    canPropose:        open,
    canVote:           open,
    canRsvp:           open,
    canShareInvite:    open,
    canEditTripInfo:   open && admin,
    canRegenerateInvite: open && admin,
    canRemoveMember:   memberUid => manages(memberUid),
    canMakeAdmin:      memberUid => manages(memberUid) && !isAdmin(trip, memberUid),
    // RN-05 holds by construction: the admin doing this keeps the role, so the trip keeps at least one admin.
    canRevokeAdmin:    memberUid => manages(memberUid) && isAdmin(trip, memberUid),
    canEditActivity:   activity => open && ownsOrAdmin(activity),
    canDeleteActivity: activity => open && ownsOrAdmin(activity),
    canLeave:          leaveBlockReason(trip, uid, today) === null,
  };
}
