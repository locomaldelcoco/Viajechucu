import { addMember, findTripByInviteCode } from '../data/tripRepository';
import { setCurrentTripId } from '../data/userRepository';
import { isFinished, isMember } from '../domain/trip';
import { ensure } from './guard';

export async function joinTrip(code, user) {
  const trip = await findTripByInviteCode(code);
  ensure(trip, 'Código inválido. Pedíselo a quien creó el viaje.');
  if (!isMember(trip, user.uid)) {
    ensure(!isFinished(trip), 'Este viaje ya finalizó. No se pueden sumar nuevos miembros.');
    await addMember(trip.id, user);
  }
  await setCurrentTripId(user.uid, trip.id);
  return trip.id;
}
