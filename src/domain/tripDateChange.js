import { tripStatus, TRIP_STATUS } from './trip';
import { daysBetween, getTripDays, parseTripDate, shiftIsoDay, startOfDay, validateTripDates, validateTripLength } from './tripDates';

const fail = error => ({ error });

// Works out what changing a trip's dates does to it and its activities (RN-13 to RN-17),
// without changing anything. Activities in the result are the objects passed in.
export function planDateChange(trip, activities, startDate, endDate, today = new Date()) {
  const status    = tripStatus(trip, today);
  const scheduled = activities.filter(a => a.day);

  if (status === TRIP_STATUS.FINISHED) return fail('El viaje ya finalizó. Sus fechas no se pueden cambiar.');

  if (!startDate && !endDate) {
    if (status !== TRIP_STATUS.PLANNED) return fail('Las fechas de un viaje en curso no se pueden quitar.');
    return { removesDates: true, finishesNow: false, shiftDays: 0, moved: [], unscheduled: scheduled, deleted: [] };
  }

  let finishesNow = false;
  if (status === TRIP_STATUS.ONGOING) {
    if (startDate !== trip.startDate) return fail('La salida de un viaje en curso no se puede cambiar.');
    const start = parseTripDate(startDate);
    const end   = parseTripDate(endDate);
    if (!end || isNaN(end)) return fail('Elegí la fecha de regreso.');
    if (end < start) return fail('La fecha de regreso no puede ser anterior a la de salida.');
    const lengthError = validateTripLength(start, end);
    if (lengthError) return fail(lengthError);
    finishesNow = end < startOfDay(today);
  } else {
    const error = validateTripDates(startDate, endDate, today);
    if (error) return fail(error);
  }

  const oldStart  = parseTripDate(trip.startDate);
  const shiftDays = oldStart ? daysBetween(oldStart, parseTripDate(startDate)) : 0;
  const newDays   = new Set(getTripDays(startDate, endDate));

  const moved = [], unscheduled = [], deleted = [];
  for (const activity of scheduled) {
    const day = shiftIsoDay(activity.day, shiftDays);
    if (newDays.has(day)) { if (day !== activity.day) moved.push({ activity, day }); }
    else (finishesNow ? deleted : unscheduled).push(activity);
  }
  // RN-15: on a trip that ends now, anything without a day never happened.
  if (finishesNow) deleted.push(...activities.filter(a => !a.day));

  return { removesDates: false, finishesNow, shiftDays, moved, unscheduled, deleted };
}
