import { PAL, FONT } from '../theme';

// Fills the phone screen; on wider screens it becomes a centered column (see .app-screen in GlobalStyles).
export const AppScreen = ({ children, bg = PAL.bg }) => (
  <div className="app-screen" style={{ background: bg, fontFamily: FONT, color: PAL.ink }}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {children}
    </div>
  </div>
);
