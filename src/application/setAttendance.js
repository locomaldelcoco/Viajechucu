import { updateRsvp } from '../data/activityRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

export async function setAttendance(trip, activityId, uid, status) {
  ensure(tripPermissions(trip, uid).canRsvp, 'No se puede confirmar asistencia en este viaje.');
  await updateRsvp(trip.id, activityId, uid, status);
}
