import React from 'react';
import { groupTripsByStatus, memberCount } from '../../domain/trip';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { formatTripRange } from '../format';
import { PAL, alpha } from '../theme';
import { tripTheme } from '../../domain/tripTheme';
import { themeById } from '../themes';

const tripFlag = trip => (tripTheme(trip) === 'original' ? '' : `${themeById(tripTheme(trip)).flag} `);

const SECTIONS = [
  { key: 'ongoing',  title: 'En curso',     dot: PAL.green },
  { key: 'planned',  title: 'Planificados', dot: PAL.primary },
  { key: 'finished', title: 'Historial',    dot: PAL.inkSoft },
];

export const TripsScreen = ({ navigate = () => {}, trips = [], currentTripId = null, onSelectTrip = () => {} }) => {
  const groups = groupTripsByStatus(trips);
  const [selecting, setSelecting] = React.useState(null);

  const select = async tripId => {
    if (selecting) return;
    setSelecting(tripId);
    try { await onSelectTrip(tripId); }
    catch { setSelecting(null); }
  };

  return (
    <AppScreen bg={PAL.bg}>
      <div style={{ padding:'12px 18px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div onClick={() => navigate('home')} style={{ width:38, height:38, borderRadius:11, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="back" size={18} color={PAL.ink}/>
        </div>
        <div style={{ fontSize:17, fontWeight:700 }}>Mis viajes</div>
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'8px 20px 16px', display:'flex', flexDirection:'column', gap:22 }}>
        {SECTIONS.filter(s => groups[s.key].length).map(section => (
          <div key={section.key}>
            <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.7, marginBottom:10 }}>
              {section.title} · {groups[section.key].length}
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {groups[section.key].map(trip => {
                const isCurrent = trip.id === currentTripId;
                const members   = memberCount(trip);
                const detail    = [formatTripRange(trip.startDate, trip.endDate), trip.destination !== trip.name ? trip.destination : null]
                  .filter(Boolean).join(' · ');
                return (
                  <div key={trip.id} onClick={() => select(trip.id)} style={{
                    background:PAL.white, borderRadius:16, padding:'13px 14px',
                    border:`1.5px solid ${isCurrent ? PAL.primary : PAL.line}`,
                    display:'flex', alignItems:'center', gap:12, cursor:'pointer',
                    opacity: selecting && selecting !== trip.id ? 0.5 : 1,
                  }}>
                    <div style={{ width:10, height:10, borderRadius:'50%', background:section.dot, flexShrink:0 }}/>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontSize:15, fontWeight:700, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{tripFlag(trip)}{trip.name}</div>
                      <div style={{ fontSize:12, color:PAL.inkSoft, marginTop:2 }}>
                        {[detail || 'Sin fechas', `${members} viajero${members !== 1 ? 's' : ''}`].join(' · ')}
                      </div>
                    </div>
                    {isCurrent ? (
                      <div style={{ background:PAL.primarySoft, color:PAL.primaryDeep, padding:'4px 10px', borderRadius:100, fontSize:11, fontWeight:700, flexShrink:0 }}>Actual</div>
                    ) : selecting === trip.id ? (
                      <div style={{ fontSize:12, color:PAL.inkSoft, flexShrink:0 }}>Abriendo…</div>
                    ) : (
                      <Icon name="chevR" size={16} color={PAL.inkSoft}/>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={{ padding:'12px 20px 22px', flexShrink:0 }}>
        <div onClick={() => navigate('new-trip')} style={{ background:PAL.primary, color:'#fff', borderRadius:16, padding:'15px', textAlign:'center', fontWeight:700, fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, boxShadow:`0 10px 24px -6px ${alpha(PAL.primary, 40)}` }}>
          <Icon name="plus" size={18} color="#fff" stroke={2.4}/>
          Crear o unirme a un viaje
        </div>
      </div>
    </AppScreen>
  );
};
