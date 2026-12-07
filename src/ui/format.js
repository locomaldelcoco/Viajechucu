const _DAY_NAMES  = ['dom','lun','mar','mié','jue','vie','sáb'];

export function dayLabel(iso) { const [y,m,d]=iso.split('-').map(Number); return _DAY_NAMES[new Date(y,m-1,d).getDay()]; }

export function dayNum(iso)   { return parseInt(iso.split('-')[2]); }

export function relTime(ts) {
  if (!ts) return '';
  const diff = Date.now() - ts.toMillis();
  const h = Math.floor(diff / 3600000);
  if (h < 1) return 'hace un momento';
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
}
