import { PAL } from './theme';

// The type is saved as the activity's icon. Colors come from the type and the current theme,
// so activities follow the trip's theme; the color stored on older activities is ignored.
export const ACTIVITY_TYPES = [
  { icon: 'food',  label: 'Comida',      tone: 'accent' },
  { icon: 'hike',  label: 'Excursión',   tone: 'primary' },
  { icon: 'mus',   label: 'Cultura',     tone: 'accent' },
  { icon: 'bed',   label: 'Alojamiento', tone: 'primary' },
  { icon: 'plane', label: 'Transporte',  tone: 'accent' },
  { icon: 'star',  label: 'Otra',        tone: 'primary' },
];

const TONES = {
  primary: { color: PAL.primary, soft: PAL.primarySoft },
  accent:  { color: PAL.accent,  soft: PAL.accentSoft },
};

export function activityColors(icon) {
  const type = ACTIVITY_TYPES.find(t => t.icon === icon);
  return TONES[type?.tone || 'primary'];
}
