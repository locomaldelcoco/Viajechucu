import React from 'react';
import { groupTripsByStatus } from '../../domain/trip';
import { Icon } from './Icon';
import { formatTripRange, TRIP_STATUS_LABEL } from '../format';
import { PAL } from '../theme';
import { tripTheme } from '../../domain/tripTheme';
import { themeById } from '../themes';

const tripFlag = trip => (tripTheme(trip) === 'original' ? '' : `${themeById(tripTheme(trip)).flag} `);

const STATUS_DOT = { ongoing: PAL.green, planned: PAL.primary, finished: PAL.inkSoft };

export const TripSwitcherSheet = ({ trips, currentTripId, onSelect, onSeeAll, onClose }) => {
  const groups = groupTripsByStatus(trips);
  const ordered = ['ongoing', 'planned', 'finished'].flatMap(status => groups[status].map(trip => ({ trip, status })));
  const [selecting, setSelecting] = React.useState(null);

  const select = async tripId => {
    if (selecting) return;
    if (tripId === currentTripId) { onClose(); return; }
    setSelecting(tripId);
    try { await onSelect(tripId); onClose(); }
    catch { setSelecting(null); }
  };

  return (
    <div onClick={onClose} style={{ position:'absolute', inset:0, background:'rgba(18,24,38,0.45)', zIndex:50, display:'flex', alignItems:'flex-end' }}>
      <div onClick={e => e.stopPropagation()} style={{ width:'100%', maxHeight:'72%', background:PAL.white, borderRadius:'24px 24px 0 0', display:'flex', flexDirection:'column' }}>
        <div style={{ display:'flex', justifyContent:'center', padding:'10px 0 4px' }}>
          <div style={{ width:40, height:4, borderRadius:2, background:PAL.line }}/>
        </div>
        <div style={{ padding:'8px 22px 12px', fontSize:17, fontWeight:700 }}>Cambiar de viaje</div>

        <div style={{ overflowY:'auto', padding:'0 14px', display:'flex', flexDirection:'column', gap:4 }}>
          {ordered.map(({ trip, status }) => {
            const isCurrent = trip.id === currentTripId;
            return (
              <div key={trip.id} onClick={() => select(trip.id)} style={{
                display:'flex', alignItems:'center', gap:12, padding:'12px 10px', borderRadius:14, cursor:'pointer',
                background: isCurrent ? PAL.primarySoft : 'transparent',
                opacity: selecting && selecting !== trip.id ? 0.5 : 1,
              }}>
                <div style={{ width:10, height:10, borderRadius:'50%', background:STATUS_DOT[status], flexShrink:0 }}/>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:15, fontWeight:700, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{tripFlag(trip)}{trip.name}</div>
                  <div style={{ fontSize:12, color:PAL.inkSoft, marginTop:2 }}>
                    {[TRIP_STATUS_LABEL[status], formatTripRange(trip.startDate, trip.endDate)].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {isCurrent
                  ? <Icon name="check" size={18} color={PAL.primary} stroke={2.4}/>
                  : selecting === trip.id && <span style={{ fontSize:12, color:PAL.inkSoft }}>Abriendo…</span>}
              </div>
            );
          })}
        </div>

        <div onClick={onSeeAll} style={{ margin:'10px 20px 22px', padding:'13px', borderRadius:14, border:`1px solid ${PAL.line}`, textAlign:'center', fontSize:14, fontWeight:700, color:PAL.primaryDeep, cursor:'pointer' }}>
          Ver todos mis viajes
        </div>
      </div>
    </div>
  );
};
