import React from 'react';
import { memberCount as countMembers } from '../../domain/trip';
import { tripPermissions } from '../../domain/permissions';
import { voteActivity } from '../../application/voteActivity';
import { setAttendance } from '../../application/setAttendance';
import { deleteActivity } from '../../application/deleteActivity';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { Tap } from '../components/Tap';
import { dayLabel, dayNum } from '../format';
import { PAL, PEOPLE_COLORS } from '../theme';
import { activityColors } from '../activityTypes';

export const ActivityDetailScreen = ({ navigate = () => {}, activity = {}, currentTrip = null, currentUser = null }) => {
  const [rsvp, setRsvp]               = React.useState(activity.rsvp?.[currentUser?.uid] || null);
  const [localVotes, setLocalVotes]   = React.useState(activity.votes || {});
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleting, setDeleting]       = React.useState(false);

  const perms     = tripPermissions(currentTrip, currentUser?.uid);
  const myVote    = !!(localVotes[currentUser?.uid]);
  const voteCount = Object.keys(localVotes).length;
  const memberCount = countMembers(currentTrip);

  const propObj = {
    name:     activity.proposer?.name    || 'Alguien',
    photoURL: activity.proposer?.photoURL || null,
    initial:  (activity.proposer?.name   || 'A')[0].toUpperCase(),
    color:    PAL.inkSoft,
  };

  // Voters: match vote UIDs to trip member data for avatars
  const voters = Object.keys(localVotes).map((uid, i) => {
    const m = currentTrip?.members?.[uid];
    return m
      ? { name: m.name, photoURL: m.photoURL || null, initial: m.name[0].toUpperCase(), color: PEOPLE_COLORS[i % PEOPLE_COLORS.length] }
      : { name: 'Viajero', photoURL: null, initial: '?', color: PEOPLE_COLORS[i % PEOPLE_COLORS.length] };
  });

  const handleVote = async () => {
    if (!currentUser?.uid || !currentTrip?.id) return;
    const next = { ...localVotes };
    if (myVote) delete next[currentUser.uid]; else next[currentUser.uid] = true;
    setLocalVotes(next);
    try { await voteActivity(currentTrip, activity.id, currentUser.uid, myVote); }
    catch(e) { console.error('Vote error:', e); setLocalVotes(localVotes); }
  };

  const handleRsvp = async (status) => {
    const prev = rsvp;
    const next = rsvp === status ? null : status;
    setRsvp(next);
    try { await setAttendance(currentTrip, activity.id, currentUser.uid, next); }
    catch(e) { console.error('RSVP error:', e); setRsvp(prev); }
  };

  const handleDelete = async () => {
    if (!currentTrip?.id) return;
    setDeleting(true);
    try { await deleteActivity(currentTrip, activity, currentUser.uid); navigate('plan'); }
    catch(e) { console.error('Delete error:', e); setDeleting(false); setConfirmDelete(false); }
  };

  const rsvpOpts = [
    { k:'going',    label:'Voy',     icon:'check',    activeColor:PAL.green,  activeBg:PAL.greenSoft },
    { k:'maybe',    label:'Tal vez', icon:'question', activeColor:PAL.yellow, activeBg:PAL.yellowSoft },
    { k:'notgoing', label:'No voy',  icon:'cross',    activeColor:PAL.red,    activeBg:PAL.redSoft },
  ];

  if (!activity.title) return (
    <AppScreen bg={PAL.bg}>
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <span style={{ color:PAL.inkSoft }}>Sin actividad</span>
      </div>
    </AppScreen>
  );

  const headerColor = activityColors(activity.icon).color;

  return (
    <AppScreen bg={PAL.bg}>
      {/* Header */}
      <div style={{ background:headerColor, padding:'14px 16px 28px', position:'relative', overflow:'hidden', zIndex:0 }}>
        <div style={{ position:'absolute', right:-30, top:-30, width:120, height:120, borderRadius:'50%', background:'rgba(255,255,255,0.12)', pointerEvents:'none', zIndex:-1 }}/>
        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
          <Tap>
            <div onClick={() => navigate('plan')} style={{ width:36, height:36, borderRadius:10, background:'rgba(255,255,255,0.22)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
              <Icon name="back" size={18} color="#fff"/>
            </div>
          </Tap>
          <div style={{ flex:1 }}/>
          {perms.canEditActivity(activity) && (
            <div
              onClick={() => navigate('form', { activity: { ...activity, votes: localVotes, rsvp: { ...(activity.rsvp || {}), [currentUser.uid]: rsvp } } })}
              style={{ width:36, height:36, borderRadius:10, background:'rgba(255,255,255,0.22)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
            >
              <Icon name="edit" size={17} color="#fff"/>
            </div>
          )}
          {perms.canDeleteActivity(activity) && (
            <div onClick={() => setConfirmDelete(true)} style={{ width:36, height:36, borderRadius:10, background:'rgba(255,255,255,0.22)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
              <Icon name="trash" size={17} color="#fff"/>
            </div>
          )}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:44, height:44, borderRadius:14, background:'rgba(255,255,255,0.25)', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Icon name={activity.icon || 'star'} size={24} color="#fff" stroke={2}/>
          </div>
          <div>
            <div style={{ fontSize:20, fontWeight:700, color:'#fff', letterSpacing:-0.3 }}>{activity.title}</div>
            {activity.place && <div style={{ fontSize:12, color:'rgba(255,255,255,0.8)', marginTop:2 }}>{activity.place}</div>}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:12, padding:'16px 18px' }}>

        {/* Meta row */}
        <div style={{ display:'flex', gap:8 }}>
          {activity.day && (
            <div style={{ flex:1, background:PAL.white, borderRadius:14, padding:'10px 12px', border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', gap:8 }}>
              <Icon name="calendar" size={16} color={PAL.inkSoft}/>
              <div>
                <div style={{ fontSize:10, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>Día</div>
                <div style={{ fontSize:13, fontWeight:700 }}>{dayLabel(activity.day)} {dayNum(activity.day)}</div>
              </div>
            </div>
          )}
          {activity.time && activity.time !== '—' && (
            <div style={{ flex:1, background:PAL.white, borderRadius:14, padding:'10px 12px', border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', gap:8 }}>
              <Icon name="clock" size={16} color={PAL.inkSoft}/>
              <div>
                <div style={{ fontSize:10, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>Hora</div>
                <div style={{ fontSize:13, fontWeight:700 }}>{activity.time}</div>
              </div>
            </div>
          )}
          {activity.cost && (
            <div style={{ flex:1, background:PAL.white, borderRadius:14, padding:'10px 12px', border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', gap:8 }}>
              <Icon name="dollar" size={16} color={PAL.inkSoft}/>
              <div>
                <div style={{ fontSize:10, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>Costo</div>
                <div style={{ fontSize:13, fontWeight:700 }}>{activity.cost}</div>
              </div>
            </div>
          )}
        </div>

        {/* Proposer */}
        <div style={{ background:PAL.white, borderRadius:14, padding:'12px 14px', border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', gap:10 }}>
          <Avatar p={propObj} size={28}/>
          <div>
            <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600 }}>Propuesto por</div>
            <div style={{ fontSize:14, fontWeight:700, color:PAL.ink }}>{propObj.name}</div>
          </div>
        </div>

        {/* Notes */}
        {activity.notes ? (
          <div style={{ background:PAL.white, borderRadius:14, padding:'12px 14px', border:`1px solid ${PAL.line}` }}>
            <div style={{ fontSize:10, color:PAL.inkSoft, fontWeight:700, textTransform:'uppercase', letterSpacing:0.5, marginBottom:6 }}>Notas</div>
            <div style={{ fontSize:13, color:PAL.ink, lineHeight:1.5 }}>{activity.notes}</div>
          </div>
        ) : null}

        {/* Votes */}
        <div style={{ background:PAL.white, borderRadius:14, padding:'12px 14px', border:`1px solid ${PAL.line}` }}>
          <div style={{ fontSize:10, color:PAL.inkSoft, fontWeight:700, textTransform:'uppercase', letterSpacing:0.5, marginBottom:10 }}>Interés del grupo</div>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom: voters.length > 0 ? 12 : 0 }}>
            <div style={{ flex:1, height:8, borderRadius:4, background:PAL.line, overflow:'hidden' }}>
              <div style={{ height:'100%', width:`${memberCount > 0 ? (voteCount/memberCount)*100 : 0}%`, background:myVote ? PAL.red : PAL.accent, borderRadius:4, transition:'width 0.3s' }}/>
            </div>
            <span style={{ fontSize:13, fontWeight:700, color: myVote ? PAL.red : PAL.ink, minWidth:32 }}>{voteCount}/{memberCount}</span>
            {perms.canVote && (
              <Tap>
                <div onClick={handleVote} style={{ display:'flex', alignItems:'center', gap:6, background: myVote ? PAL.redSoft : PAL.accentSoft, padding:'8px 14px', borderRadius:10, cursor:'pointer' }}>
                  <Icon name="heart" size={17} color={myVote ? PAL.red : PAL.accent} stroke={myVote ? 2.5 : 1.8}/>
                  <span style={{ fontSize:13, fontWeight:700, color: myVote ? PAL.red : PAL.accentInk }}>{myVote ? 'Votado' : 'Votar'}</span>
                </div>
              </Tap>
            )}
          </div>
          {voters.length > 0 && (
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {voters.map((v, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:5 }}>
                  <Avatar p={v} size={26} ring ringColor={PAL.accentSoft}/>
                  <span style={{ fontSize:11, color:PAL.inkSoft }}>{v.name.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RSVP bar */}
      <div style={{ padding:'10px 18px 14px', background:PAL.white, borderTop:`1px solid ${PAL.line}`, flexShrink:0 }}>
        <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:700, textTransform:'uppercase', letterSpacing:0.5, marginBottom:10 }}>
          Tu confirmación{!perms.canRsvp && ' · viaje finalizado'}
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {rsvpOpts.map(o => {
            const active = rsvp === o.k;
            return (
              <Tap key={o.k}>
                <div onClick={perms.canRsvp ? () => handleRsvp(o.k) : undefined} style={{
                  flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:5,
                  padding:'10px 6px', borderRadius:14, cursor: perms.canRsvp ? 'pointer' : 'default', transition:'all 0.15s',
                  opacity: !perms.canRsvp && !active ? 0.45 : 1,
                  background: active ? o.activeBg : PAL.bg,
                  border: `${active ? 2 : 1}px solid ${active ? o.activeColor : PAL.line}`,
                }}>
                  <Icon name={o.icon} size={18} color={active ? o.activeColor : PAL.inkSoft} stroke={2.2}/>
                  <span style={{ fontSize:11, fontWeight: active ? 700 : 500, color: active ? o.activeColor : PAL.inkSoft }}>{o.label}</span>
                </div>
              </Tap>
            );
          })}
        </div>
      </div>

      {/* Delete confirmation overlay */}
      {confirmDelete && (
        <div style={{ position:'absolute', inset:0, background:'rgba(0,0,0,0.5)', display:'flex', alignItems:'center', justifyContent:'center', borderRadius:32, zIndex:10 }}>
          <div style={{ background:PAL.white, borderRadius:20, padding:'24px 22px', margin:'0 24px', textAlign:'center' }}>
            <div style={{ fontSize:16, fontWeight:700, marginBottom:8 }}>¿Eliminar actividad?</div>
            <div style={{ fontSize:13, color:PAL.inkSoft, marginBottom:18 }}>"{activity.title}" se eliminará del plan.</div>
            <div style={{ display:'flex', gap:10 }}>
              <div onClick={() => setConfirmDelete(false)} style={{ flex:1, padding:'12px', borderRadius:12, border:`1px solid ${PAL.line}`, fontSize:14, fontWeight:700, cursor:'pointer', textAlign:'center' }}>Cancelar</div>
              <div onClick={deleting ? undefined : handleDelete} style={{ flex:1, padding:'12px', borderRadius:12, background: deleting ? PAL.line : PAL.red, color:'#fff', fontSize:14, fontWeight:700, cursor: deleting ? 'default' : 'pointer', textAlign:'center' }}>{deleting ? '…' : 'Eliminar'}</div>
            </div>
          </div>
        </div>
      )}
    </AppScreen>
  );
};
