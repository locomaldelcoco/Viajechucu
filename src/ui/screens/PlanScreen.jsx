import React from 'react';
import { tripPermissions } from '../../domain/permissions';
import { getActivities } from '../../data/activityRepository';
import { voteActivity } from '../../application/voteActivity';
import { deleteActivity } from '../../application/deleteActivity';
import { setTripDates } from '../../application/setTripDates';
import { getTripDays } from '../../domain/tripDates';
import { Avatar, AvatarStack } from '../components/Avatar';
import { DateRangePicker } from '../components/DateRangePicker';
import { Icon } from '../components/Icon';
import { Phone } from '../components/Phone';
import { ReadOnlyBanner } from '../components/ReadOnlyBanner';
import { Tap } from '../components/Tap';
import { dayLabel, dayNum } from '../format';
import { PAL } from '../theme';

export const PlanScreen = ({ navigate = () => {}, currentTrip = null, currentUser = null, onTripUpdate = () => {} }) => {
  const tripDays = getTripDays(currentTrip?.startDate, currentTrip?.endDate);
  const [activeDay, setActiveDay]   = React.useState(tripDays[0] || '');
  const [activities, setActivities] = React.useState([]);
  const [loading, setLoading]       = React.useState(true);
  const [deleting, setDeleting]     = React.useState(null);
  const [editingDates, setEditingDates] = React.useState(false);
  const [dateRange, setDateRange]   = React.useState({ startDate: currentTrip?.startDate || '', endDate: currentTrip?.endDate || '' });
  const [savingDates, setSavingDates] = React.useState(false);
  const [datesError, setDatesError]   = React.useState(null);

  const perms = tripPermissions(currentTrip, currentUser?.uid);
  const tripPeople = Object.values(currentTrip?.members || {}).map((m, i) => ({
    name: m.name, photoURL: m.photoURL || null,
    initial: m.name.charAt(0).toUpperCase(),
    color: ['#FF6B35','#1FA2D8','#F4B941','#2E9E6A'][i % 4],
  }));

  React.useEffect(() => {
    if (!currentTrip?.id) { setLoading(false); return; }
    getActivities(currentTrip.id)
      .then(acts => { setActivities(acts); setLoading(false); })
      .catch(() => setLoading(false));
  }, [currentTrip?.id]);

  const dayActivities = activities
    .filter(a => a.day === activeDay)
    .sort((a, b) => (a.time === '—' ? '99:99' : a.time || '00:00').localeCompare(b.time === '—' ? '99:99' : b.time || '00:00'));

  const unassignedActivities = activities.filter(a => !a.day);

  const handleVote = async (act) => {
    if (!currentUser?.uid) return;
    const hasVoted = !!(act.votes || {})[currentUser.uid];
    setActivities(prev => prev.map(a => {
      if (a.id !== act.id) return a;
      const votes = { ...(a.votes || {}) };
      if (hasVoted) delete votes[currentUser.uid]; else votes[currentUser.uid] = true;
      return { ...a, votes };
    }));
    try { await voteActivity(currentTrip, act.id, currentUser.uid, hasVoted); }
    catch(err) {
      console.error('Vote error:', err);
      setActivities(prev => prev.map(a => a.id === act.id ? act : a));
    }
  };

  const handleDelete = async (id) => {
    const activity = activities.find(a => a.id === id);
    setActivities(prev => prev.filter(a => a.id !== id));
    setDeleting(null);
    try { await deleteActivity(currentTrip, activity, currentUser.uid); }
    catch(err) {
      console.error('Delete error:', err);
      setActivities(prev => [...prev, activity]);
    }
  };

  const handleSaveDates = async () => {
    if (!dateRange.startDate || !dateRange.endDate) return;
    setSavingDates(true);
    setDatesError(null);
    try {
      onTripUpdate(await setTripDates(currentTrip, currentUser.uid, dateRange.startDate, dateRange.endDate));
      setEditingDates(false);
    } catch(err) {
      setDatesError(err.message || 'No se pudieron guardar las fechas.');
    } finally { setSavingDates(false); }
  };

  return (
    <Phone bg={PAL.bg}>
      {/* Top bar */}
      <div style={{ padding:'10px 16px', display:'flex', alignItems:'center', gap:8 }}>
        <Tap>
          <div onClick={() => navigate('home')} style={{ width:40, height:40, borderRadius:12, background:PAL.white, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            <Icon name="back" size={20} color={PAL.ink}/>
          </div>
        </Tap>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>{currentTrip?.destination || currentTrip?.name || 'Mi viaje'}</div>
          <div style={{ fontSize:17, fontWeight:700, marginTop:-1 }}>Plan del viaje</div>
        </div>
        <AvatarStack people={tripPeople} size={26} bg={PAL.bg}/>
      </div>

      {/* Day strip */}
      <div style={{ padding:'4px 16px 12px', display:'flex', gap:8, overflowX:'auto' }}>
        {tripDays.length === 0
          ? <div style={{ fontSize:13, color:PAL.inkSoft, padding:'10px 0', display:'flex', alignItems:'center', gap:10 }}>
              <span>Sin fechas asignadas.</span>
              {perms.canEditTripInfo && !editingDates && (
                <span onClick={() => setEditingDates(true)} style={{ color:PAL.blue, fontWeight:700, cursor:'pointer', textDecoration:'underline' }}>Agregar fechas</span>
              )}
            </div>
          : tripDays.map(d => {
              const a = d === activeDay;
              return (
                <div key={d} onClick={() => setActiveDay(d)} style={{
                  flexShrink:0, width:52, padding:'10px 0', borderRadius:14, textAlign:'center',
                  background: a ? PAL.blue : PAL.white, color: a ? '#fff' : PAL.ink,
                  border:`1px solid ${a ? PAL.blue : PAL.line}`,
                  cursor:'pointer', transition:'background 0.15s',
                }}>
                  <div style={{ fontSize:10, fontWeight:600, opacity: a ? 0.7 : 0.55, textTransform:'uppercase' }}>{dayLabel(d)}</div>
                  <div style={{ fontSize:17, fontWeight:700, marginTop:2 }}>{dayNum(d)}</div>
                </div>
              );
            })
        }
      </div>

      {/* Inline date editor */}
      {editingDates && (
        <div style={{ padding:'0 16px 12px', flexShrink:0 }}>
          <DateRangePicker
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onChange={dr => setDateRange(dr)}
          />
          {datesError && <div style={{ fontSize:12, color:PAL.red, fontWeight:600, marginTop:10, textAlign:'center' }}>{datesError}</div>}
          <div style={{ display:'flex', gap:8, marginTop:10 }}>
            <div onClick={savingDates || !dateRange.startDate || !dateRange.endDate ? undefined : handleSaveDates}
              style={{ flex:1, background: (!dateRange.startDate || !dateRange.endDate || savingDates) ? PAL.line : PAL.blue, color:'#fff', borderRadius:12, padding:'12px', textAlign:'center', fontWeight:700, fontSize:14, cursor: (!dateRange.startDate || !dateRange.endDate || savingDates) ? 'default' : 'pointer' }}>
              {savingDates ? 'Guardando…' : 'Guardar fechas'}
            </div>
            <div onClick={() => setEditingDates(false)}
              style={{ flex:1, background:PAL.white, border:`1px solid ${PAL.line}`, borderRadius:12, padding:'12px', textAlign:'center', fontWeight:700, fontSize:14, cursor:'pointer' }}>
              Cancelar
            </div>
          </div>
        </div>
      )}

      {/* Items */}
      <div style={{ flex:1, padding:'4px 16px 12px', overflowY:'auto', display:'flex', flexDirection:'column', gap:10 }}>
        {loading && (
          <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', opacity:0.4 }}>
            <div style={{ fontSize:14, color:PAL.inkSoft }}>Cargando…</div>
          </div>
        )}
        {!loading && dayActivities.length === 0 && (
          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10, opacity:0.5 }}>
            <Icon name="calendar" size={36} color={PAL.inkSoft}/>
            <div style={{ fontSize:14, color:PAL.inkSoft, fontWeight:600 }}>Sin actividades este día</div>
          </div>
        )}
        {!loading && dayActivities.map(e => {
          const myVote   = !!(e.votes || {})[currentUser?.uid];
          const voteCount = Object.keys(e.votes || {}).length;
          const propObj  = { name: e.proposer?.name || '?', photoURL: e.proposer?.photoURL || null, initial: (e.proposer?.name || '?')[0].toUpperCase(), color: PAL.inkSoft };
          return (
            <div key={e.id}>
              <div onClick={() => navigate('activity-detail', { activity: e })}
                style={{ background:PAL.white, borderRadius:16, padding:12, border:`1px solid ${PAL.line}`, display:'flex', gap:12, alignItems:'flex-start', cursor:'pointer' }}>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, paddingTop:2 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, width:38, textAlign:'center' }}>{e.time || '—'}</div>
                  <Icon name="drag" size={14} color={PAL.line} stroke={2}/>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:4 }}>
                    <div style={{ width:22, height:22, borderRadius:7, background:e.color || PAL.blue, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <Icon name={e.icon || 'star'} size={13} color="#fff" stroke={2.2}/>
                    </div>
                    <span style={{ fontSize:14.5, fontWeight:700 }}>{e.title}</span>
                  </div>
                  {e.place && <div style={{ fontSize:12, color:PAL.inkSoft, marginBottom:6 }}>{e.place}</div>}
                  {e.cost && <div style={{ marginBottom:6 }}><span style={{ fontSize:11, fontWeight:700, color:PAL.orangeInk }}>{e.cost}</span></div>}
                  <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                    <Avatar p={propObj} size={20}/>
                    <span style={{ fontSize:11, color:PAL.inkSoft }}>Propuso <b style={{ color:PAL.ink }}>{e.proposer?.name?.split(' ')[0] || 'Alguien'}</b></span>
                    <div onClick={perms.canVote ? ev => { ev.stopPropagation(); handleVote(e); } : undefined}
                      style={{ display:'flex', alignItems:'center', gap:4, cursor: perms.canVote ? 'pointer' : 'inherit', marginLeft:'auto' }}>
                      <Icon name="heart" size={15} color={myVote ? PAL.red : PAL.inkSoft} stroke={myVote ? 2.5 : 1.8}/>
                      <span style={{ fontSize:11, color: myVote ? PAL.red : PAL.inkSoft, fontWeight: myVote ? 700 : 500 }}>{voteCount}</span>
                    </div>
                  </div>
                </div>
                {perms.canDeleteActivity(e) && (
                  <div onClick={ev => ev.stopPropagation()}>
                    <div onClick={() => setDeleting(e.id)} style={{ padding:4, cursor:'pointer' }}>
                      <Icon name="trash" size={16} color={deleting === e.id ? PAL.red : PAL.inkSoft}/>
                    </div>
                  </div>
                )}
              </div>
              {deleting === e.id && (
                <div style={{ background:'#FBE5E5', borderRadius:'0 0 16px 16px', padding:'10px 14px', display:'flex', alignItems:'center', gap:8, marginTop:-4 }}>
                  <span style={{ flex:1, fontSize:12, color:PAL.red, fontWeight:600 }}>¿Eliminar "{e.title}"?</span>
                  <div onClick={() => handleDelete(e.id)} style={{ padding:'5px 12px', borderRadius:8, background:PAL.red, color:'#fff', fontSize:12, fontWeight:700, cursor:'pointer' }}>Sí</div>
                  <div onClick={() => setDeleting(null)} style={{ padding:'5px 12px', borderRadius:8, background:PAL.bg, border:`1px solid ${PAL.line}`, fontSize:12, fontWeight:700, cursor:'pointer' }}>No</div>
                </div>
              )}
            </div>
          );
        })}

        {/* Actividades sin día asignado */}
        {unassignedActivities.length > 0 && (
          <div style={{ marginTop: dayActivities.length > 0 ? 16 : 0 }}>
            <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.6, marginBottom:8 }}>Sin día asignado</div>
            {unassignedActivities.map(e => {
              const myVote    = !!(e.votes || {})[currentUser?.uid];
              const voteCount = Object.keys(e.votes || {}).length;
              const propObj   = { name: e.proposer?.name || '?', photoURL: e.proposer?.photoURL || null, initial: (e.proposer?.name || '?')[0].toUpperCase(), color: PAL.inkSoft };
              return (
                <div key={e.id} style={{ marginBottom:10 }}>
                  <div onClick={() => navigate('activity-detail', { activity: e })}
                    style={{ background:PAL.white, borderRadius:16, padding:12, border:`1.5px dashed ${PAL.line}`, display:'flex', gap:12, alignItems:'flex-start', cursor:'pointer', opacity:0.85 }}>
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4, paddingTop:2 }}>
                      <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, width:38, textAlign:'center' }}>—</div>
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:2 }}>
                        <div style={{ width:22, height:22, borderRadius:6, background: e.color || PAL.blue, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                          <Icon name={e.icon || 'star'} size={12} color="#fff" stroke={2}/>
                        </div>
                        <span style={{ fontSize:14, fontWeight:700, flex:1, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{e.title}</span>
                      </div>
                      {e.place && <div style={{ fontSize:12, color:PAL.inkSoft, marginBottom:4 }}>{e.place}</div>}
                      <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <Avatar p={propObj} size={16}/>
                        <span style={{ fontSize:11, color:PAL.inkSoft }}>{propObj.name}</span>
                        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:4 }}>
                          <Icon name="heart" size={13} color={myVote ? PAL.red : PAL.inkSoft} stroke={myVote ? 2.5 : 1.8}/>
                          <span style={{ fontSize:11, color:PAL.inkSoft }}>{voteCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating add */}
      <div style={{ padding:'0 20px 14px' }}>
        {!perms.canPropose ? <ReadOnlyBanner/> : <Tap>
          <div onClick={() => navigate('type-pick')} style={{ background:PAL.orange, color:'#fff', borderRadius:16, padding:'14px', textAlign:'center', fontWeight:700, fontSize:15, boxShadow:'0 10px 24px -6px rgba(255,107,53,0.55)', display:'flex', alignItems:'center', justifyContent:'center', gap:8, cursor:'pointer' }}>
            <Icon name="plus" size={18} color="#fff" stroke={2.4}/>
            Proponer actividad
          </div>
        </Tap>}
      </div>
    </Phone>
  );
};
