import { getTripDays } from './tripDates';

export const EDITABLE_ACTIVITY_FIELDS = ['title', 'place', 'day', 'time', 'cost', 'notes'];

// Returns an error message or null.
export function validateActivity(activity, trip) {
  if (!activity.title?.trim()) return 'El título es obligatorio.';
  if (activity.day && !getTripDays(trip.startDate, trip.endDate).includes(activity.day)) {
    return 'El día elegido no está dentro de las fechas del viaje.';
  }
  return null;
}

export function pickEditableFields(changes) {
  return Object.fromEntries(EDITABLE_ACTIVITY_FIELDS.filter(k => k in changes).map(k => [k, changes[k]]));
}
