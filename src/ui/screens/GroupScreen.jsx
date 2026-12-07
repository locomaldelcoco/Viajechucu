import React from 'react';
import { isAdmin as isTripAdmin } from '../../domain/trip';
import { removeTripMember } from '../../data/tripRepository';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { Phone } from '../components/Phone';
import { TabBar } from '../components/TabBar';
import { Tap } from '../components/Tap';
import { shareInviteLink } from '../inviteLink';
import { PAL } from '../theme';

export const GroupScreen = ({ navigate = () => {}, currentUser = null, currentTrip = null, onTripUpdate = () => {} }) => {
  const COLORS = ['#FF6B35','#1FA2D8','#F4B941','#2E9E6A','#9C6FDE','#E94B7D'];
  const members = Object.entries(currentTrip?.members || {}).map(([uid, m], i) => ({
    id: uid, name: m.name, photoURL: m.photoURL || null,
    initial: m.name.charAt(0).toUpperCase(), color: COLORS[i % COLORS.length],
    role: m.role, me: uid === currentUser?.uid,
  }));
  const isAdmin = isTripAdmin(currentTrip, currentUser?.uid);
  const [copied,   setCopied]   = React.useState(false);
  const [linkCopied, setLinkCopied] = React.useState(false);
  const [removing, setRemoving] = React.useState(null);
  const [removing2, setRemoving2] = React.useState(false);

  const handleRemove = async (uid) => {
    setRemoving2(true);
    try {
      await removeTripMember(currentTrip.id, uid);
      const newMembers   = { ...currentTrip.members };
      delete newMembers[uid];
      const newMemberIds = (currentTrip.memberIds || []).filter(id => id !== uid);
      onTripUpdate({ ...currentTrip, members: newMembers, memberIds: newMemberIds });
    } finally { setRemoving(null); setRemoving2(false); }
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(currentTrip?.inviteCode || '').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = async () => {
    try {
      if (await shareInviteLink(currentTrip) === 'copied') {
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2500);
      }
    } catch (e) { console.warn('No se pudo compartir:', e); }
  };

  return (
    <Phone bg={PAL.bg}>
      <div style={{ padding:'10px 16px', display:'flex', alignItems:'center', gap:10, background:PAL.white, borderBottom:`1px solid ${PAL.line}`, flexShrink:0 }}>
        <Tap>
          <div onClick={() => navigate('home')} style={{ width:40, height:40, borderRadius:12, background:PAL.bg, border:`1px solid ${PAL.line}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
            <Icon name="back" size={20} color={PAL.ink}/>
          </div>
        </Tap>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, textTransform:'uppercase', letterSpacing:0.4 }}>{currentTrip?.name || 'Mi viaje'}</div>
          <div style={{ fontSize:17, fontWeight:700 }}>Grupo</div>
        </div>
        <div style={{ fontSize:12, fontWeight:700, color:'#fff', background:PAL.blue, padding:'4px 10px', borderRadius:100 }}>
          {members.length} miembro{members.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:16, padding:'16px 20px' }}>
        <div>
          <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.7, marginBottom:10 }}>Integrantes</div>
          <div style={{ background:PAL.white, borderRadius:16, border:`1px solid ${PAL.line}`, overflow:'hidden' }}>
            {members.map((m, i) => (
              <div key={m.id}>
                <div style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderBottom: removing === m.id ? 'none' : (i < members.length-1 ? `1px solid ${PAL.line}` : 'none') }}>
                  <div style={{ position:'relative', flexShrink:0 }}>
                    <Avatar p={m} size={44}/>
                    <div style={{ position:'absolute', bottom:0, right:0, width:12, height:12, borderRadius:'50%', background: m.role==='admin' ? PAL.orange : PAL.green, border:`2px solid #fff` }}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <span style={{ fontSize:14, fontWeight:700 }}>{m.name}</span>
                      {m.me && <span style={{ fontSize:10, color:PAL.inkSoft }}>(vos)</span>}
                    </div>
                    <span style={{ fontSize:11, fontWeight:600, color: m.role==='admin' ? PAL.orangeInk : PAL.inkSoft, textTransform:'capitalize' }}>{m.role}</span>
                  </div>
                  {isAdmin && !m.me && (
                    removing === m.id ? (
                      <div style={{ display:'flex', gap:6 }}>
                        <div onClick={() => handleRemove(m.id)} style={{ padding:'5px 10px', borderRadius:8, background:PAL.red, color:'#fff', fontSize:11, fontWeight:700, cursor:'pointer', opacity: removing2 ? 0.6 : 1 }}>
                          {removing2 ? '…' : 'Eliminar'}
                        </div>
                        <div onClick={() => setRemoving(null)} style={{ padding:'5px 10px', borderRadius:8, background:PAL.bg, border:`1px solid ${PAL.line}`, fontSize:11, fontWeight:700, cursor:'pointer' }}>No</div>
                      </div>
                    ) : (
                      <div onClick={() => setRemoving(m.id)} style={{ width:32, height:32, borderRadius:9, background:'#FBE5E5', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                        <Icon name="trash" size={15} color={PAL.red}/>
                      </div>
                    )
                  )}
                </div>
                {removing === m.id && (
                  <div style={{ padding:'8px 16px 12px', background:'#FBE5E5' }}>
                    <span style={{ fontSize:12, color:PAL.red, fontWeight:600 }}>¿Eliminar a {m.name} del grupo?</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
            <div style={{ fontSize:11, fontWeight:700, color:PAL.inkSoft, textTransform:'uppercase', letterSpacing:0.7, marginBottom:10 }}>Invitar al grupo</div>
            <div style={{ background:PAL.white, borderRadius:16, border:`1px solid ${PAL.line}`, padding:'14px 16px' }}>
              <div style={{ fontSize:12, color:PAL.inkSoft, marginBottom:12 }}>Compartí el link o el código. Para unirse, la otra persona tiene que iniciar sesión con Google.</div>
              <div style={{ background:PAL.bg, borderRadius:12, padding:'14px', textAlign:'center', marginBottom:12, border:`1px solid ${PAL.line}` }}>
                <div style={{ fontSize:11, color:PAL.inkSoft, fontWeight:600, marginBottom:4 }}>CÓDIGO DE INVITACIÓN</div>
                <div style={{ fontSize:32, fontWeight:900, letterSpacing:8, color:PAL.blue, fontFamily:'monospace' }}>
                  {currentTrip?.inviteCode || '------'}
                </div>
              </div>
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                <Tap>
                  <div onClick={handleShare} style={{ background: linkCopied ? PAL.green : PAL.blue, color:'#fff', borderRadius:12, padding:'12px', textAlign:'center', fontWeight:700, fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, transition:'background 0.2s' }}>
                    <Icon name={linkCopied ? 'check' : 'users'} size={16} color="#fff"/>
                    {linkCopied ? '¡Link copiado!' : 'Compartir link'}
                  </div>
                </Tap>
                <Tap>
                  <div onClick={handleCopy} style={{ background: copied ? PAL.greenSoft : PAL.white, color: copied ? PAL.green : PAL.ink, border:`1px solid ${copied ? PAL.green : PAL.line}`, borderRadius:12, padding:'11px', textAlign:'center', fontWeight:700, fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                    <Icon name={copied ? 'check' : 'sparkle'} size={16} color={copied ? PAL.green : PAL.ink}/>
                    {copied ? '¡Código copiado!' : 'Copiar código'}
                  </div>
                </Tap>
              </div>
            </div>
        </div>
      </div>

      <TabBar active="group" onTab={k => {
        if (k === 'home')  navigate('home');
        if (k === 'plan')  navigate('type-pick');
        if (k === 'me')    navigate('profile');
        if (k === 'map')   navigate('map');
      }}/>
    </Phone>
  );
};
