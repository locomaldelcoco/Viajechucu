import { updateTripDates } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { validateTripDates } from '../domain/tripDates';
import { ensure } from './guard';

export async function setTripDates(trip, uid, startDate, endDate) {
  ensure(tripPermissions(trip, uid).canEditTripInfo, 'Solo un admin puede cambiar las fechas de un viaje no finalizado.');
  const dateError = validateTripDates(startDate, endDate);
  ensure(!dateError, dateError);
  await updateTripDates(trip.id, startDate, endDate);
  return { ...trip, startDate, endDate };
}
