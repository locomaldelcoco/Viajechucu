import { updateActivity } from '../data/activityRepository';
import { pickEditableFields, validateActivity } from '../domain/activity';
import { tripPermissions } from '../domain/permissions';
import { ensure } from './guard';

export async function editActivity(trip, activity, uid, changes) {
  ensure(tripPermissions(trip, uid).canEditActivity(activity), 'Solo quien la propuso o un admin pueden editar esta actividad.');
  const fields = pickEditableFields(changes);
  const error  = validateActivity({ ...activity, ...fields }, trip);
  ensure(!error, error);
  await updateActivity(trip.id, activity.id, fields);
  return { ...activity, ...fields };
}
