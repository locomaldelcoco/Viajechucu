import { Icon } from './Icon';
import { Tap } from './Tap';
import { PAL, alpha } from '../theme';

export const TabBar = ({ active = 'plan', onTab = () => {}, canPropose = true }) => {
  const tabs = [
    { k: 'home', label: 'Inicio', icon: 'home' },
    { k: 'map', label: 'Mapa', icon: 'map' },
    { k: 'plan', label: 'Proponer', icon: 'plus', fab: true },
    { k: 'group', label: 'Grupo', icon: 'users' },
    { k: 'me', label: 'Perfil', icon: 'user' },
  ];
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around',
      // Reaches into the screen's bottom safe-area padding so the bar stays flush with the home indicator.
      padding: '10px 14px calc(14px + env(safe-area-inset-bottom))',
      marginBottom: 'calc(-1 * env(safe-area-inset-bottom))',
      background: PAL.white,
      borderTop: `1px solid ${PAL.line}`, flexShrink: 0,
      position: 'relative', zIndex: 10,
    }}>
      {tabs.map(t => {
        const isA = t.k === active;
        if (t.fab) return (
          <Tap key={t.k}>
            <div onClick={canPropose ? () => onTab(t.k) : undefined} aria-disabled={!canPropose} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, marginTop: -22, cursor: canPropose ? 'pointer' : 'default' }}>
              <div style={{ width: 54, height: 54, borderRadius: 18, background: canPropose ? PAL.accent : PAL.line, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: canPropose ? `0 10px 20px -4px ${alpha(PAL.accent, 50)}, 0 4px 8px ${alpha(PAL.accent, 25)}` : 'none', color: '#fff' }}>
                <Icon name="plus" size={26} color="#fff" stroke={2.4}/>
              </div>
              <span style={{ fontSize: 10, fontWeight: 600, color: canPropose ? PAL.accentInk : PAL.inkSoft, letterSpacing: 0.2 }}>{t.label}</span>
            </div>
          </Tap>
        );
        return (
          <div key={t.k} onClick={() => onTab(t.k)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 54, cursor: 'pointer' }}>
            <Icon name={t.icon} size={22} color={isA ? PAL.primary : PAL.inkSoft} stroke={isA ? 2.2 : 1.8}/>
            <span style={{ fontSize: 10, fontWeight: isA ? 700 : 500, color: isA ? PAL.primary : PAL.inkSoft }}>{t.label}</span>
          </div>
        );
      })}
    </div>
  );
};
