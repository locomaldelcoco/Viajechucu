import React from 'react';
import { proposeActivity } from '../../application/proposeActivity';
import { editActivity } from '../../application/editActivity';
import { getTripDays } from '../../domain/tripDates';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { PlacesInput } from '../components/PlacesInput';
import { Tap } from '../components/Tap';
import { dayLabel, dayNum } from '../format';
import { activityColors } from '../activityTypes';
import { PAL, alpha } from '../theme';

export const ActivityFormScreen = ({ navigate = () => {}, currentTrip = null, currentUser = null, actIcon = 'star', actLabel = 'Actividad', activity = null }) => {
  const editing  = !!activity;
  const icon     = editing ? activity.icon  || 'star'   : actIcon;
  const color    = activityColors(icon).color;
  const tripDays = getTripDays(currentTrip?.startDate, currentTrip?.endDate);
  const [title, setTitle]   = React.useState(activity?.title || '');
  const [place, setPlace]   = React.useState(activity?.place || '');
  const [day, setDay]       = React.useState(editing ? activity.day || '' : tripDays[0] || '');
  const [time, setTime]     = React.useState(activity?.time && activity.time !== '—' ? activity.time : '');
  const [cost, setCost]     = React.useState(activity?.cost || '');
  const [notes, setNotes]   = React.useState(activity?.notes || '');
  const [saving, setSaving] = React.useState(false);
  const [err, setErr]       = React.useState('');

  const inp = { background:PAL.white, borderRadius:14, padding:'13px 16px', border:`1px solid ${PAL.line}`, fontSize:16, width:'100%', outline:'none', fontFamily:'Inter, sans-serif', color:PAL.ink, boxSizing:'border-box' };

  const handleSubmit = async () => {
    if (!title.trim()) { setErr('El título es obligatorio.'); return; }
    if (!currentTrip?.id || !currentUser?.uid) return;
    setSaving(true); setErr('');
    const fields = {
      title: title.trim(),
      place: place.trim(),
      time:  time.trim() || '—',
      cost:  cost.trim(),
      notes: notes.trim(),
    };
    try {
      if (editing) {
        const updated = await editActivity(currentTrip, activity, currentUser.uid, { ...fields, day });
        navigate('activity-detail', { activity: updated });
      } else {
        await proposeActivity(currentTrip, currentUser, { ...fields, day: day || tripDays[0] || '', icon });
        navigate('plan');
      }
    } catch(e) {
      setErr(e.message || 'Error al guardar. Intentá de nuevo.');
      setSaving(false);
    }
  };

  return (
    <AppScreen bg={PAL.bg}>
      <div style={{ padding:'10px 16px', display:'flex', alignItems:'center', gap:10 }}>
        <Tap>
          <div onClick={() => editing ? navigate('activity-detail', { activity }) : navigate('type-pick')} style={{ width:40, height:40, borderRadius:12, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            <Icon name="back" size={20} color={PAL.ink}/>
          </div>
        </Tap>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>{currentTrip?.name || 'Viaje'}</div>
          <div style={{ fontSize:17, fontWeight:700 }}>{editing ? 'Editar actividad' : `Nueva ${actLabel.toLowerCase()}`}</div>
        </div>
        <div style={{ width:40, height:40, borderRadius:14, background:color, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon name={icon} size={20} color="#fff"/>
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
              {editing && (
                <div onClick={() => setDay('')} style={{
                  flexShrink:0, padding:'10px 14px', borderRadius:12, textAlign:'center', display:'flex', alignItems:'center',
                  background: !day ? PAL.primary : PAL.white, color: !day ? '#fff' : PAL.inkSoft,
                  border:`1px ${!day ? 'solid' : 'dashed'} ${!day ? PAL.primary : PAL.line}`, cursor:'pointer', fontSize:12, fontWeight:700,
                }}>Sin día</div>
              )}
              {tripDays.map(d => (
                <div key={d} onClick={() => setDay(d)} style={{
                  flexShrink:0, padding:'10px 14px', borderRadius:12, textAlign:'center',
                  background: d === day ? PAL.primary : PAL.white,
                  color: d === day ? '#fff' : PAL.ink,
                  border:`1px solid ${d === day ? PAL.primary : PAL.line}`,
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
          <div onClick={saving ? undefined : handleSubmit} style={{ background: saving ? PAL.line : PAL.primary, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor: saving ? 'default' : 'pointer', boxShadow: saving ? 'none' : `0 10px 24px -6px ${alpha(PAL.primary, 40)}` }}>
            {saving ? 'Guardando…' : editing ? 'Guardar cambios' : 'Proponer al grupo'}
          </div>
        </Tap>
      </div>
    </AppScreen>
  );
};
