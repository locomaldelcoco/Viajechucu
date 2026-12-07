const _MONTH_IDX = {ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,oct:9,nov:10,dic:11};

export function parseTripDate(str) {
  if (!str) return null;
  const p = str.toLowerCase().split(' ');
  if (p.length < 3) return null;
  return new Date(+p[2], _MONTH_IDX[p[1]], +p[0]);
}

export function isoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

export function getTripDays(startDate, endDate) {
  const s = parseTripDate(startDate);
  if (!s) return [];
  const e = parseTripDate(endDate) || new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6);
  const days = [];
  const cur = new Date(s);
  while (cur <= e && days.length < 30) { days.push(isoDate(new Date(cur))); cur.setDate(cur.getDate()+1); }
  return days;
}
