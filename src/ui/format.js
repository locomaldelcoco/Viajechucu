const _DAY_NAMES  = ['dom','lun','mar','mié','jue','vie','sáb'];

export function dayLabel(iso) { const [y,m,d]=iso.split('-').map(Number); return _DAY_NAMES[new Date(y,m-1,d).getDay()]; }

export function dayNum(iso)   { return parseInt(iso.split('-')[2]); }

// "10 ene 2027" + "14 ene 2027" → "10 al 14 ene 2027"
export function formatTripRange(start, end) {
  if (!start) return '';
  if (!end)   return start;
  const ps = start.toLowerCase().split(' ');
  const pe = end.toLowerCase().split(' ');
  if (ps[2] === pe[2] && ps[1] === pe[1]) return `${ps[0]} al ${pe[0]} ${pe[1]} ${pe[2]}`;
  if (ps[2] === pe[2])                    return `${ps[0]} ${ps[1]} al ${pe[0]} ${pe[1]} ${pe[2]}`;
  return `${start} al ${end}`;
}

export const TRIP_STATUS_LABEL = {
  ongoing:  'En curso',
  planned:  'Planificado',
  finished: 'Finalizado',
};

export function relTime(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts.toMillis();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'hace un momento';
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
}
