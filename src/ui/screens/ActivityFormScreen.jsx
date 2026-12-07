import React from 'react';
import { addActivity } from '../../data/activityRepository';
import { getTripDays } from '../../domain/tripDates';
import { Icon } from '../components/Icon';
import { Phone } from '../components/Phone';
import { PlacesInput } from '../components/PlacesInput';
import { Tap } from '../components/Tap';
import { dayLabel, dayNum } from '../format';
import { PAL } from '../theme';

export const ActivityFormScreen = ({ navigate = () => {}, currentTrip = null, currentUser = null, actIcon = 'star', actColor = PAL.blue, actLabel = 'Actividad' }) => {
  const tripDays = getTripDays(currentTrip?.startDate, currentTrip?.endDate);
  const [title, setTitle]   = React.useState('');
  const [place, setPlace]   = React.useState('');
  const [day, setDay]       = React.useState(tripDays[0] || '');
  const [time, setTime]     = React.useState('');
  const [cost, setCost]     = React.useState('');
  const [notes, setNotes]   = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [err, setErr]       = React.useState('');

  const inp = { background:PAL.white, borderRadius:14, padding:'13px 16px', border:`1px solid ${PAL.line}`, fontSize:14, width:'100%', outline:'none', fontFamily:'Inter, sans-serif', color:PAL.ink, boxSizing:'border-box' };

  const handleSubmit = async () => {
    if (!title.trim()) { setErr('El título es obligatorio.'); return; }
    if (!currentTrip?.id || !currentUser?.uid) return;
    setSaving(true); setErr('');
    try {
      await addActivity(currentTrip.id, {
        title: title.trim(),
        place: place.trim(),
        day: day || tripDays[0] || '',
        time: time.trim() || '—',
        icon: actIcon,
        color: actColor,
        cost: cost.trim(),
        notes: notes.trim(),
        proposer: { uid: currentUser.uid, name: currentUser.displayName || 'Viajero', photoURL: currentUser.photoURL || null },
        votes: {},
      });
      navigate('plan');
    } catch(e) {
      setErr('Error al guardar. Intentá de nuevo.');
      setSaving(false);
    }
  };

  return (
    <Phone bg={PAL.bg}>
      <div style={{ padding:'10px 16px', display:'flex', alignItems:'center', gap:10 }}>
        <Tap>
          <div onClick={() => navigate('type-pick')} style={{ width:40, height:40, borderRadius:12, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            <Icon name="back" size={20} color={PAL.ink}/>
          </div>
        </Tap>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>{currentTrip?.name || 'Viaje'}</div>
          <div style={{ fontSize:17, fontWeight:700 }}>Nueva {actLabel.toLowerCase()}</div>
        </div>
        <div style={{ width:40, height:40, borderRadius:14, background:actColor, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon name={actIcon} size={20} color="#fff"/>
        </div>
      </div>

      <div style={{ flex:1, padding:'8px 20px', display:'flex', flexDirection:'column', gap:14, overflowY:'auto' }}>
        {/* Title */}
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:6 }}>Título *</div>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder={`Ej: ${actLabel} en el destino`} style={inp}/>
        </div>

        {/* Place */}
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:6 }}>Lugar</div>
          <PlacesInput value={place} onChange={setPlace} placeholder="Buscar lugar..." inputStyle={inp}/>
        </div>

        {/* Day strip */}
        {tripDays.length > 0 && (
          <div>
            <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:6 }}>Día</div>
            <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:4 }}>
              {tripDays.map(d => (
                <div key={d} onClick={() => setDay(d)} style={{
                  flexShrink:0, padding:'10px 14px', borderRadius:12, textAlign:'center',
                  background: d === day ? PAL.blue : PAL.white,
                  color: d === day ? '#fff' : PAL.ink,
                  border:`1px solid ${d === day ? PAL.blue : PAL.line}`,
                  cursor:'pointer',
                }}>
                  <div style={{ fontSize:10, fontWeight:600, opacity:0.7, textTransform:'uppercase' }}>{dayLabel(d)}</div>
                  <div style={{ fontSize:17, fontWeight:700 }}>{dayNum(d)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Time */}
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:6 }}>Horario</div>
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            style={inp}
          />
        </div>

        {/* Cost */}
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:6 }}>Costo estimado</div>
          <input
            value={cost}
            inputMode="numeric"
            placeholder="Opcional"
            onChange={e => {
              const digits = e.target.value.replace(/\D/g, '');
              if (!digits) { setCost(''); return; }
              setCost('$ ' + parseInt(digits, 10).toLocaleString('es-AR'));
            }}
            style={inp}
          />
        </div>

        {/* Notes */}
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:6 }}>Notas para el grupo</div>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Reservas, qué llevar, etc." rows={3} style={{ ...inp, resize:'none' }}/>
        </div>

        {err && <div style={{ fontSize:12, color:PAL.red, fontWeight:600 }}>{err}</div>}
      </div>

      <div style={{ padding:'8px 20px 16px' }}>
        <Tap>
          <div onClick={saving ? undefined : handleSubmit} style={{ background: saving ? PAL.line : PAL.blue, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor: saving ? 'default' : 'pointer', boxShadow: saving ? 'none' : '0 10px 24px -6px rgba(31,162,216,0.4)' }}>
            {saving ? 'Guardando…' : 'Proponer al grupo'}
          </div>
        </Tap>
      </div>
    </Phone>
  );
};
