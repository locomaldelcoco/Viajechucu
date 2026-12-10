import React from 'react';
import { editTripInfo } from '../../application/editTripInfo';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { PlacesInput } from '../components/PlacesInput';
import { PAL, FONT } from '../theme';

// RF-02.6: an admin changes the trip's name and destination.
export const TripInfoScreen = ({ navigate = () => {}, currentTrip = null, currentUser = null, onTripUpdate = () => {} }) => {
  // A trip created without a destination stores its name there; show it empty so it is not mistaken for a place.
  const initialDest = currentTrip.destination === currentTrip.name ? '' : (currentTrip.destination || '');
  const [name, setName]     = React.useState(currentTrip.name || '');
  const [dest, setDest]     = React.useState(initialDest);
  const [saving, setSaving] = React.useState(false);
  const [error, setError]   = React.useState(null);

  const unchanged = name.trim() === currentTrip.name && dest.trim() === initialDest;
  const canSave   = !saving && !unchanged && name.trim().length > 0;

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      onTripUpdate(await editTripInfo(currentTrip, currentUser.uid, { name, destination: dest }));
      navigate('home');
    } catch (e) {
      setError(e.message || 'No se pudieron guardar los cambios.');
      setSaving(false);
    }
  };

  const label = { fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:8 };
  const inp = {
    width:'100%', padding:'13px 16px', borderRadius:14,
    border:`1.5px solid ${PAL.line}`, fontSize:16, fontFamily:FONT,
    background:PAL.white, color:PAL.ink, boxSizing:'border-box',
  };

  return (
    <AppScreen bg={PAL.bg}>
      <div style={{ padding:'12px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div onClick={() => navigate('home')} style={{ width:38, height:38, borderRadius:11, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="back" size={18} color={PAL.ink}/>
        </div>
        <div>
          <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>{currentTrip.name}</div>
          <div style={{ fontSize:17, fontWeight:700 }}>Editar viaje</div>
        </div>
      </div>

      <div style={{ flex:1, padding:'8px 20px', display:'flex', flexDirection:'column', gap:14, overflowY:'auto' }}>
        <div>
          <div style={label}>Nombre del viaje *</div>
          <input style={inp} value={name} onChange={e => { setName(e.target.value); setError(null); }} placeholder="Ej: Patagonia con los pibes"/>
        </div>
        <div>
          <div style={label}>Destino</div>
          <PlacesInput value={dest} onChange={v => { setDest(v); setError(null); }} placeholder="Ej: Bariloche, Argentina" inputStyle={inp}/>
        </div>
        <div style={{ fontSize:12, color:PAL.inkSoft, lineHeight:1.5, padding:'0 4px' }}>
          Para cambiar las fechas, usá el calendario del plan del viaje.
        </div>
      </div>

      <div style={{ padding:'12px 20px 22px', flexShrink:0 }}>
        {error && <div style={{ fontSize:12, color:PAL.red, marginBottom:10, textAlign:'center', fontWeight:600 }}>{error}</div>}
        <div onClick={save} style={{ background: canSave ? PAL.primary : PAL.line, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor: canSave ? 'pointer' : 'default' }}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </div>
      </div>
    </AppScreen>
  );
};
