import { addActivity } from '../data/activityRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

export async function proposeActivity(trip, user, data) {
  ensure(tripPermissions(trip, user.uid).canPropose, 'No se pueden proponer actividades en este viaje.');
  return addActivity(trip.id, {
    ...data,
    proposer: { uid: user.uid, name: user.displayName || 'Viajero', photoURL: user.photoURL || null },
    votes: {},
  });
}
