export const Icon = ({ name, size = 22, color = 'currentColor', stroke = 1.8 }) => {
  const p = {
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    chevR: <polyline points="9 6 15 12 9 18"/>,
    chevL: <polyline points="15 6 9 12 15 18"/>,
    chevD: <polyline points="6 9 12 15 18 9"/>,
    pin: <><path d="M12 22s-7-7.5-7-13a7 7 0 0 1 14 0c0 5.5-7 13-7 13z"/><circle cx="12" cy="9" r="2.5"/></>,
    food: <><path d="M6 3v8a2 2 0 0 0 2 2v8"/><path d="M10 3v8"/><path d="M14 3v18"/><path d="M18 3c0 4-2 6-2 8s2 2 2 2v8"/></>,
    plane: <path d="M21 14 3 10l3-3 5 1 4-5 2 1-3 5 7 3-2 2-5-1-3 6-1-1 1-4z"/>,
    bed: <><path d="M3 18V9"/><path d="M3 13h18"/><path d="M21 18v-4a2 2 0 0 0-2-2h-9v6"/><circle cx="7" cy="11" r="2"/></>,
    hike: <><circle cx="12" cy="4" r="2"/><path d="M12 7v6l4 2v5"/><path d="M12 13l-3 3v4"/><path d="M8 9l4 2"/></>,
    mus: <><path d="M4 20V8l8-4 8 4v12"/><path d="M9 20v-6h6v6"/><line x1="4" y1="20" x2="20" y2="20"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></>,
    dollar: <><line x1="12" y1="3" x2="12" y2="21"/><path d="M17 6H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6"/></>,
    check: <polyline points="4 12 10 18 20 6"/>,
    star: <polygon points="12 3 14.8 9.3 21.5 10 16.5 14.6 18 21.2 12 17.8 6 21.2 7.5 14.6 2.5 10 9.2 9.3"/>,
    back: <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
    home: <><path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/></>,
    map: <><polygon points="3 6 9 4 15 6 21 4 21 18 15 20 9 18 3 20"/><line x1="9" y1="4" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="20"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></>,
    users: <><circle cx="9" cy="8" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c1-3 3-5 6-5s5 2 6 5"/><path d="M15 20c.5-2 2-3.5 4-3.5s2 .5 2.5 1"/></>,
    edit: <><path d="M4 20h4l11-11-4-4L4 16z"/><line x1="14" y1="6" x2="18" y2="10"/></>,
    trash: <><polyline points="4 7 20 7"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/></>,
    heart: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>,
    sparkle: <><path d="M12 3v6"/><path d="M12 15v6"/><path d="M3 12h6"/><path d="M15 12h6"/></>,
    tag: <><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.3"/></>,
    mate: <><path d="M7 9c0 6 2 11 5 11s5-5 5-11"/><path d="M6 9h12"/><path d="M13 3v6"/><path d="M11 5l2-2 2 2"/></>,
    asado: <><path d="M5 14a7 7 0 1 1 14 0"/><path d="M3 14h18"/><path d="M6 17l-1 4"/><path d="M18 17l1 4"/><path d="M9 6V3"/><path d="M12 5V2"/><path d="M15 6V3"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 3v2"/><path d="M12 19v2"/><path d="M3 12h2"/><path d="M19 12h2"/><path d="M5.6 5.6l1.4 1.4"/><path d="M17 17l1.4 1.4"/><path d="M5.6 18.4 7 17"/><path d="M17 7l1.4-1.4"/></>,
    bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2H4.5z"/><path d="M10 20a2 2 0 0 0 4 0"/></>,
    msg: <><path d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.5-4.5A8 8 0 1 1 21 12z"/></>,
    cross: <><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></>,
    question: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7v.5"/><circle cx="12" cy="17" r="0.6" fill="currentColor"/></>,
    drag: <><circle cx="9" cy="6" r="1.2" fill="currentColor"/><circle cx="9" cy="12" r="1.2" fill="currentColor"/><circle cx="9" cy="18" r="1.2" fill="currentColor"/><circle cx="15" cy="6" r="1.2" fill="currentColor"/><circle cx="15" cy="12" r="1.2" fill="currentColor"/><circle cx="15" cy="18" r="1.2" fill="currentColor"/></>,
    split: <><circle cx="6" cy="12" r="3"/><circle cx="18" cy="12" r="3"/><line x1="9" y1="12" x2="15" y2="12"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0 }}>
      {p[name]}
    </svg>
  );
};
