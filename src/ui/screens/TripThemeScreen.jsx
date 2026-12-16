import React from 'react';
import { setTripTheme } from '../../application/setTripTheme';
import { tripTheme } from '../../domain/tripTheme';
import { AppScreen } from '../components/AppScreen';
import { Icon } from '../components/Icon';
import { applyTheme, THEMES } from '../themes';
import { PAL, alpha } from '../theme';

export const TripThemeScreen = ({ navigate = () => {}, currentTrip = null, currentUser = null, onTripUpdate = () => {} }) => {
  const saved = tripTheme(currentTrip);
  const [selected, setSelected] = React.useState(saved);
  const [saving, setSaving]     = React.useState(false);
  const [error, setError]       = React.useState(null);
  const savedRef = React.useRef(saved);

  // Preview the selection live; leaving without saving restores the trip's theme.
  React.useEffect(() => { applyTheme(selected); }, [selected]);
  React.useEffect(() => () => applyTheme(savedRef.current), []);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await setTripTheme(currentTrip, currentUser.uid, selected);
      savedRef.current = selected;
      onTripUpdate(updated);
      navigate('profile');
    } catch (e) {
      setError(e.message || 'No se pudo guardar el tema.');
      setSaving(false);
    }
  };

  const changed = selected !== saved;

  return (
    <AppScreen bg={PAL.bg}>
      <div style={{ padding:'12px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div onClick={() => navigate('profile')} style={{ width:38, height:38, borderRadius:11, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="back" size={18} color={PAL.ink}/>
        </div>
        <div>
          <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>{currentTrip?.name}</div>
          <div style={{ fontSize:17, fontWeight:700 }}>Tema del viaje</div>
        </div>
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'4px 20px 12px' }}>
        <div style={{ fontSize:13, color:PAL.inkSoft, lineHeight:1.5, marginBottom:14 }}>
          Elegí los colores del viaje. Todo el grupo lo va a ver con este tema.
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          {THEMES.map(theme => {
            const on = theme.id === selected;
            const c = theme.colors;
            return (
              <div key={theme.id} onClick={() => setSelected(theme.id)} style={{
                background:PAL.white, borderRadius:16, overflow:'hidden', cursor:'pointer',
                border:`2px solid ${on ? c.primary : PAL.line}`,
                boxShadow: on ? `0 8px 20px -8px ${alpha(c.primary, 60)}` : 'none',
              }}>
                <div style={{ background:c.primary, padding:'14px 12px 22px', color:'#fff', display:'flex', alignItems:'center', gap:8 }}>
                  <span style={{ fontSize:20 }}>{theme.flag}</span>
                  <span style={{ fontSize:14, fontWeight:700 }}>{theme.name}</span>
                </div>
                <div style={{ padding:'10px 12px 12px', display:'flex', alignItems:'center', gap:8, marginTop:-10, background:PAL.white, borderRadius:'12px 12px 0 0' }}>
                  <span style={{ background:c.accentSoft, color:c.accentInk, fontSize:10, fontWeight:700, padding:'3px 8px', borderRadius:100 }}>VIAJE</span>
                  <span style={{ width:22, height:22, borderRadius:7, background:c.accent }}/>
                  <span style={{ flex:1 }}/>
                  {on && <Icon name="check" size={18} color={c.primary} stroke={2.6}/>}
                </div>
              </div>
            );
          })}
        </div>
        {error && <div style={{ fontSize:12, color:PAL.red, fontWeight:600, textAlign:'center', marginTop:14 }}>{error}</div>}
      </div>

      <div style={{ padding:'10px 20px 18px', flexShrink:0 }}>
        <div onClick={changed && !saving ? save : undefined} style={{ background: changed ? PAL.primary : PAL.line, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor: changed ? 'pointer' : 'default' }}>
          {saving ? 'Guardando…' : 'Guardar tema'}
        </div>
      </div>
    </AppScreen>
  );
};
