import { updateTripTheme } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { isValidTheme } from '../domain/tripTheme';
import { ensure } from './guard';

export async function setTripTheme(trip, uid, theme) {
  ensure(tripPermissions(trip, uid).canEditTripInfo, 'Solo un admin puede cambiar el tema de un viaje no finalizado.');
  ensure(isValidTheme(theme), 'Ese tema no existe.');
  await updateTripTheme(trip.id, theme);
  return { ...trip, theme };
}
