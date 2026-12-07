import { removeActivity } from '../data/activityRepository';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

export async function deleteActivity(trip, activity, uid) {
  ensure(tripPermissions(trip, uid).canDeleteActivity(activity), 'Solo quien la propuso o un admin pueden borrar esta actividad.');
  await removeActivity(trip.id, activity.id);
}
