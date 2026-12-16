import React from 'react';
import { createTrip } from '../../application/createTrip';
import { joinTrip } from '../../application/joinTrip';
import { DateRangePicker } from '../components/DateRangePicker';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { PlacesInput } from '../components/PlacesInput';
import { PAL, FONT, alpha } from '../theme';

export const NewTripScreen = ({ currentUser, onTripReady, onCancel = null, invite = null }) => {
  const [mode, setMode]         = React.useState(invite ? 'join' : null);
  const [loading, setLoading]   = React.useState(false);
  const [error, setError]       = React.useState(invite?.message || null);
  const [tripName, setTripName] = React.useState('');
  const [dest, setDest]         = React.useState('');
  const [dateRange, setDateRange] = React.useState({ startDate:'', endDate:'' });
  const [showCal, setShowCal]   = React.useState(false);
  const [code, setCode]         = React.useState(invite?.code || '');

  React.useEffect(() => {
    if (!invite) return;
    setMode('join');
    setCode(invite.code);
    setError(invite.message);
  }, [invite]);

  const firstName = currentUser?.displayName?.split(' ')[0] || 'viajero';

  const inp = {
    width:'100%', padding:'13px 16px', borderRadius:14,
    border:`1.5px solid ${PAL.line}`, fontSize:16, fontFamily:FONT,
    background:PAL.white, color:PAL.ink, boxSizing:'border-box',
  };

  const handleCreate = async () => {
    if (!tripName.trim()) { setError('Ponele un nombre al viaje.'); return; }
    setLoading(true); setError(null);
    try {
      const id = await createTrip({ name:tripName.trim(), destination:dest.trim(), startDate:dateRange.startDate, endDate:dateRange.endDate }, currentUser);
      onTripReady(id);
    } catch(e) { setError(e.message || 'No se pudo crear. Intentá de nuevo.'); setLoading(false); }
  };

  const handleJoin = async () => {
    if (code.trim().length < 4) { setError('Ingresá el código de invitación.'); return; }
    setLoading(true); setError(null);
    try {
      const id = await joinTrip(code.trim(), currentUser);
      onTripReady(id);
    } catch(e) { setError(e.message || 'Código inválido.'); setLoading(false); }
  };

  const dateLabel = (v, ph) => v
    ? <span style={{ fontSize:14, fontWeight:600, color:PAL.ink }}>{v}</span>
    : <span style={{ fontSize:14, color:PAL.inkSoft }}>{ph}</span>;

  if (mode === 'create') return (
    <AppScreen bg={PAL.bg}>
      <div style={{ padding:'12px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div onClick={() => { setMode(null); setError(null); }} style={{ width:38, height:38, borderRadius:11, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="back" size={18} color={PAL.ink}/>
        </div>
        <div style={{ fontSize:17, fontWeight:700 }}>Nuevo viaje</div>
      </div>
      <div style={{ flex:1, padding:'8px 20px', display:'flex', flexDirection:'column', gap:14, overflowY:'auto' }}>
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:8 }}>Nombre del viaje *</div>
          <input style={inp} placeholder="Ej: Patagonia con los pibes" value={tripName} onChange={e => setTripName(e.target.value)}/>
        </div>
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:8 }}>Destino</div>
          <PlacesInput value={dest} onChange={setDest} placeholder="Ej: Bariloche, Argentina" inputStyle={inp}/>
        </div>
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.5, marginBottom:8 }}>Fechas</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom: showCal ? 12 : 0 }}>
            {[
              { label:'Desde', val:dateRange.startDate, ph:'Día de salida' },
              { label:'Hasta', val:dateRange.endDate,   ph:'Día de regreso' },
            ].map(f => (
              <div key={f.label} onClick={() => setShowCal(v=>!v)} style={{ background:PAL.white, borderRadius:14, padding:'12px 14px', border:`1.5px solid ${showCal ? PAL.primary : PAL.line}`, cursor:'pointer' }}>
                <div style={{ fontSize:10, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.4, marginBottom:4 }}>{f.label}</div>
                {dateLabel(f.val, f.ph)}
              </div>
            ))}
          </div>
          {showCal && (
            <DateRangePicker
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={dr => { setDateRange(dr); if (dr.startDate && dr.endDate) setShowCal(false); }}
            />
          )}
        </div>
      </div>
      <div style={{ padding:'12px 20px 22px', flexShrink:0 }}>
        {error && <div style={{ fontSize:12, color:PAL.red, marginBottom:10, textAlign:'center', fontWeight:600 }}>{error}</div>}
        <div onClick={loading ? undefined : handleCreate} style={{ background:loading ? PAL.line : PAL.primary, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor:loading?'default':'pointer', boxShadow:loading?'none':`0 10px 24px -6px ${alpha(PAL.primary, 40)}` }}>
          {loading ? 'Creando viaje…' : 'Crear viaje'}
        </div>
      </div>
    </AppScreen>
  );

  if (mode === 'join') return (
    <AppScreen bg={PAL.bg}>
      <div style={{ padding:'12px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div onClick={() => { setMode(null); setError(null); }} style={{ width:38, height:38, borderRadius:11, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="back" size={18} color={PAL.ink}/>
        </div>
        <div style={{ fontSize:17, fontWeight:700 }}>Unirme a un viaje</div>
      </div>
      <div style={{ flex:1, padding:'40px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:24 }}>
        <div style={{ width:80, height:80, borderRadius:24, background:PAL.accentSoft, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <Icon name="users" size={38} color={PAL.accent}/>
        </div>
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:20, fontWeight:700, marginBottom:6 }}>Código de invitación</div>
          <div style={{ fontSize:14, color:PAL.inkSoft, lineHeight:1.5 }}>Pedíselo a quien creó el viaje.<br/>Son 6 caracteres.</div>
        </div>
        <input
          style={{ ...inp, textAlign:'center', fontSize:28, fontWeight:800, letterSpacing:8, textTransform:'uppercase', width:'100%' }}
          placeholder="ABC123" maxLength={6}
          value={code} onChange={e => setCode(e.target.value.toUpperCase())}
        />
      </div>
      <div style={{ padding:'12px 20px 22px', flexShrink:0 }}>
        {error && <div style={{ fontSize:12, color:PAL.red, marginBottom:10, textAlign:'center', fontWeight:600 }}>{error}</div>}
        <div onClick={loading ? undefined : handleJoin} style={{ background:loading ? PAL.line : PAL.accent, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor:loading?'default':'pointer', boxShadow:loading?'none':`0 10px 24px -6px ${alpha(PAL.accent, 50)}` }}>
          {loading ? 'Uniéndome…' : 'Unirme al viaje'}
        </div>
      </div>
    </AppScreen>
  );

  return (
    <AppScreen bg={PAL.bg}>
      {onCancel && (
        <div style={{ padding:'12px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
          <div onClick={onCancel} style={{ width:38, height:38, borderRadius:11, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            <Icon name="back" size={18} color={PAL.ink}/>
          </div>
          <div style={{ fontSize:17, fontWeight:700 }}>Nuevo viaje</div>
        </div>
      )}
      <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', padding:'0 24px', gap:20 }}>
        <div style={{ textAlign:'center', marginBottom:8 }}>
          <div style={{ fontSize:26, fontWeight:800, letterSpacing:-0.5 }}>{onCancel ? '¿A dónde vamos?' : `¡Hola, ${firstName}!`}</div>
          <div style={{ fontSize:14, color:PAL.inkSoft, marginTop:8, lineHeight:1.6 }}>
            {onCancel
              ? <>Creá un viaje nuevo o sumate<br/>a uno con su código.</>
              : <>No tenés ningún viaje activo.<br/>¿Querés crear uno o unirte?</>}
          </div>
        </div>
        {[
          { mode:'create', icon:'plus',  color:PAL.primary,   bg:PAL.primarySoft,   title:'Crear un viaje',       sub:'Vos sos el admin. Invitás al resto.' },
          { mode:'join',   icon:'users', color:PAL.accent, bg:PAL.accentSoft, title:'Unirme a un viaje',    sub:'Necesitás el código de invitación.' },
        ].map(opt => (
          <div key={opt.mode} onClick={() => setMode(opt.mode)} style={{ background:PAL.white, borderRadius:20, padding:'20px', border:`1px solid ${PAL.line}`, cursor:'pointer', display:'flex', alignItems:'center', gap:16, boxShadow:'0 4px 16px rgba(0,0,0,0.06)' }}>
            <div style={{ width:56, height:56, borderRadius:18, background:opt.bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <Icon name={opt.icon} size={26} color={opt.color} stroke={2.2}/>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:16, fontWeight:700 }}>{opt.title}</div>
              <div style={{ fontSize:13, color:PAL.inkSoft, marginTop:3 }}>{opt.sub}</div>
            </div>
            <Icon name="chevR" size={18} color={PAL.inkSoft}/>
          </div>
        ))}
      </div>
    </AppScreen>
  );
};
