import { getActivities } from '../data/activityRepository';
import { applyTripDateChange } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { planDateChange } from '../domain/tripDateChange';
import { ensure } from './guard';

// confirmFinish must be true when the change finishes the trip right away (RN-15).
export async function changeTripDates(trip, uid, startDate, endDate, { confirmFinish = false } = {}) {
  ensure(tripPermissions(trip, uid).canEditTripInfo, 'Solo un admin puede cambiar las fechas de un viaje no finalizado.');

  const plan = planDateChange(trip, await getActivities(trip.id), startDate, endDate);
  ensure(!plan.error, plan.error);
  ensure(!plan.finishesNow || confirmFinish, 'Confirmá que querés finalizar el viaje.');

  const dayChanges = Object.fromEntries([
    ...plan.moved.map(({ activity, day }) => [activity.id, day]),
    ...plan.unscheduled.map(activity => [activity.id, '']),
  ]);
  const dates = { startDate: startDate || '', endDate: endDate || '' };
  await applyTripDateChange(trip.id, dates, dayChanges, plan.deleted.map(a => a.id));
  return { ...trip, ...dates };
}
