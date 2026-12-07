import { PAL, FONT } from '../theme';

export const NavPill = ({ dark = false }) => (
  <div style={{ height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
    <div style={{ width: 108, height: 4, borderRadius: 2, background: dark ? '#fff' : PAL.ink, opacity: 0.6 }}/>
  </div>
);

export const Phone = ({ children, bg = PAL.bg, navDark = false }) => (
  <div style={{
    width: 390, height: 800, borderRadius: 40, overflow: 'hidden',
    background: bg, border: `9px solid #1b2030`,
    boxShadow: '0 40px 80px -20px rgba(11,42,89,0.35), 0 8px 20px rgba(0,0,0,0.12)',
    display: 'flex', flexDirection: 'column', boxSizing: 'border-box',
    fontFamily: FONT, color: PAL.ink, position: 'relative',
  }}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {children}
    </div>
    <NavPill dark={navDark}/>
  </div>
);
