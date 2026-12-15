import { updateTripInfo } from '../data/tripRepository';
import { tripPermissions } from '../domain/permissions';
import { normalizeTripInfo } from '../domain/trip';
import { ensure } from './guard';

// RF-02.6
export async function editTripInfo(trip, uid, changes) {
  ensure(tripPermissions(trip, uid).canEditTripInfo, 'Solo un admin puede editar un viaje no finalizado.');
  const { error, ...info } = normalizeTripInfo(changes);
  ensure(!error, error);
  await updateTripInfo(trip.id, info);
  return { ...trip, ...info };
}
