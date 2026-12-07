import { toggleVote } from '../data/activityRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

export async function voteActivity(trip, activityId, uid, hasVoted) {
  ensure(tripPermissions(trip, uid).canVote, 'No se puede votar en este viaje.');
  await toggleVote(trip.id, activityId, uid, hasVoted);
}
