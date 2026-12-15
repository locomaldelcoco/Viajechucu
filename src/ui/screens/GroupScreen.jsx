import React from 'react';
import { tripPermissions } from '../../domain/permissions';
import { removeMember } from '../../application/removeMember';
import { makeAdmin } from '../../application/makeAdmin';
import { revokeAdmin } from '../../application/revokeAdmin';
import { regenerateInviteCode } from '../../application/regenerateInviteCode';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { ReadOnlyBanner } from '../components/ReadOnlyBanner';
import { TabBar } from '../components/TabBar';
import { Tap } from '../components/Tap';
import { shareInviteLink } from '../inviteLink';
import { PAL } from '../theme';

const ROLE_LABEL = { admin: 'Admin', member: 'Miembro' };

// Each member action asks for confirmation inline, under the member's row.
const MEMBER_ACTIONS = {
  admin: {
    run: makeAdmin, tone: PAL.blue, bg: PAL.blueSoft, button: 'Sí, hacer admin',
    question: name => `¿Hacer admin a ${name}?`,
    detail: 'Va a poder editar el viaje, sus actividades y gestionar el grupo.',
  },
  revoke: {
    run: revokeAdmin, tone: PAL.orangeInk, bg: PAL.orangeSoft, button: 'Quitar admin',
    question: name => `¿Quitarle el rol de admin a ${name}?`,
    detail: 'Pasa a ser miembro: sigue en el viaje, pero ya no gestiona el grupo ni edita el viaje.',
  },
  remove: {
    run: removeMember, tone: PAL.red, bg: '#FBE5E5', button: 'Eliminar',
    question: name => `¿Eliminar a ${name} del grupo?`,
    detail: null,
  },
};

export const GroupScreen = ({ navigate = () => {}, currentUser = null, currentTrip = null, onTripUpdate = () => {} }) => {
  const COLORS = ['#FF6B35','#1FA2D8','#F4B941','#2E9E6A','#9C6FDE','#E94B7D'];
  const members = Object.entries(currentTrip?.members || {}).map(([uid, m], i) => ({
    id: uid, name: m.name, photoURL: m.photoURL || null,
    initial: m.name.charAt(0).toUpperCase(), color: COLORS[i % COLORS.length],
    role: m.role, me: uid === currentUser?.uid,
  }));
  const perms = tripPermissions(currentTrip, currentUser?.uid);
  const [copied,   setCopied]   = React.useState(false);
  const [linkCopied, setLinkCopied] = React.useState(false);
  const [confirm, setConfirm] = React.useState(null); // { uid, action: keyof MEMBER_ACTIONS }
  const [busy, setBusy]       = React.useState(false);
  const [actionError, setActionError] = React.useState(null);
  const [confirmNewCode, setConfirmNewCode] = React.useState(false);
  const [codeBusy, setCodeBusy]   = React.useState(false);
  const [codeError, setCodeError] = React.useState(null);

  const askFor = (uid, action) => { setConfirm({ uid, action }); setActionError(null); };

  const runConfirmed = async () => {
    setBusy(true);
    setActionError(null);
    try {
      onTripUpdate(await MEMBER_ACTIONS[confirm.action].run(currentTrip, currentUser.uid, confirm.uid));
      setConfirm(null);
    } catch (e) {
      setActionError(e.message || 'No se pudo completar la acción.');
    } finally { setBusy(false); }
  };

  const runNewCode = async () => {
    setCodeBusy(true);
    setCodeError(null);
    try {
      onTripUpdate(await regenerateInviteCode(currentTrip, currentUser.uid));
      setConfirmNewCode(false);
    } catch (e) {
      setCodeError(e.message || 'No se pudo generar un código nuevo.');
    } finally { setCodeBusy(false); }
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
    <AppScreen bg={PAL.bg}>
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
                <div style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderBottom: confirm?.uid === m.id ? 'none' : (i < members.length-1 ? `1px solid ${PAL.line}` : 'none') }}>
                  <div style={{ position:'relative', flexShrink:0 }}>
                    <Avatar p={m} size={44}/>
                    <div style={{ position:'absolute', bottom:0, right:0, width:12, height:12, borderRadius:'50%', background: m.role==='admin' ? PAL.orange : PAL.green, border:`2px solid #fff` }}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                      <span style={{ fontSize:14, fontWeight:700 }}>{m.name}</span>
                      {m.me && <span style={{ fontSize:10, color:PAL.inkSoft }}>(vos)</span>}
                    </div>
                    <span style={{ fontSize:11, fontWeight:600, color: m.role==='admin' ? PAL.orangeInk : PAL.inkSoft }}>{ROLE_LABEL[m.role] || m.role}</span>
                  </div>
                  {confirm?.uid !== m.id && perms.canMakeAdmin(m.id) && (
                    <div onClick={() => askFor(m.id, 'admin')} style={{ padding:'6px 10px', borderRadius:9, background:PAL.blueSoft, color:PAL.blueDeep, fontSize:11, fontWeight:700, cursor:'pointer', whiteSpace:'nowrap' }}>
                      Hacer admin
                    </div>
                  )}
                  {confirm?.uid !== m.id && perms.canRevokeAdmin(m.id) && (
                    <div onClick={() => askFor(m.id, 'revoke')} style={{ padding:'6px 10px', borderRadius:9, background:PAL.orangeSoft, color:PAL.orangeInk, fontSize:11, fontWeight:700, cursor:'pointer', whiteSpace:'nowrap' }}>
                      Quitar admin
                    </div>
                  )}
                  {confirm?.uid !== m.id && perms.canRemoveMember(m.id) && (
                    <div onClick={() => askFor(m.id, 'remove')} style={{ width:32, height:32, borderRadius:9, background:'#FBE5E5', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                      <Icon name="trash" size={15} color={PAL.red}/>
                    </div>
                  )}
                </div>
                {confirm?.uid === m.id && (() => {
                  const action = MEMBER_ACTIONS[confirm.action];
                  const tone = action.tone;
                  return (
                    <div style={{ padding:'10px 16px 12px', background: action.bg, borderBottom: i < members.length-1 ? `1px solid ${PAL.line}` : 'none' }}>
                      <div style={{ fontSize:12, color:tone, fontWeight:700 }}>{action.question(m.name)}</div>
                      {action.detail && (
                        <div style={{ fontSize:11, color:PAL.inkSoft, marginTop:2 }}>{action.detail}</div>
                      )}
                      {actionError && <div style={{ fontSize:11, color:PAL.red, fontWeight:600, marginTop:6 }}>{actionError}</div>}
                      <div style={{ display:'flex', gap:6, marginTop:8 }}>
                        <div onClick={busy ? undefined : runConfirmed} style={{ padding:'6px 14px', borderRadius:8, background:tone, color:'#fff', fontSize:12, fontWeight:700, cursor:'pointer', opacity: busy ? 0.6 : 1 }}>
                          {busy ? '…' : action.button}
                        </div>
                        <div onClick={() => setConfirm(null)} style={{ padding:'6px 14px', borderRadius:8, background:PAL.white, border:`1px solid ${PAL.line}`, fontSize:12, fontWeight:700, cursor:'pointer' }}>Cancelar</div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            ))}
          </div>
        </div>

        {!perms.canShareInvite ? <ReadOnlyBanner/> : <div>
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
              {perms.canRegenerateInvite && !confirmNewCode && (
                <div onClick={() => { setConfirmNewCode(true); setCodeError(null); }} style={{ marginTop:12, fontSize:12, fontWeight:700, color:PAL.blueDeep, textAlign:'center', cursor:'pointer' }}>
                  Generar código nuevo
                </div>
              )}
              {confirmNewCode && (
                <div style={{ marginTop:12, padding:'10px 12px', borderRadius:12, background:PAL.orangeSoft }}>
                  <div style={{ fontSize:12, color:PAL.orangeInk, fontWeight:700 }}>¿Generar un código nuevo?</div>
                  <div style={{ fontSize:11, color:PAL.inkSoft, marginTop:2, lineHeight:1.5 }}>
                    El código {currentTrip?.inviteCode} y los links que ya compartiste dejan de funcionar. Quienes ya están en el grupo no se ven afectados.
                  </div>
                  {codeError && <div style={{ fontSize:11, color:PAL.red, fontWeight:600, marginTop:6 }}>{codeError}</div>}
                  <div style={{ display:'flex', gap:6, marginTop:8 }}>
                    <div onClick={codeBusy ? undefined : runNewCode} style={{ padding:'6px 14px', borderRadius:8, background:PAL.orangeInk, color:'#fff', fontSize:12, fontWeight:700, cursor:'pointer', opacity: codeBusy ? 0.6 : 1 }}>
                      {codeBusy ? '…' : 'Generar código'}
                    </div>
                    <div onClick={() => setConfirmNewCode(false)} style={{ padding:'6px 14px', borderRadius:8, background:PAL.white, border:`1px solid ${PAL.line}`, fontSize:12, fontWeight:700, cursor:'pointer' }}>Cancelar</div>
                  </div>
                </div>
              )}
            </div>
        </div>}
      </div>

      <TabBar active="group" canPropose={perms.canPropose} onTab={k => {
        if (k === 'home')  navigate('home');
        if (k === 'plan')  navigate('type-pick');
        if (k === 'me')    navigate('profile');
        if (k === 'map')   navigate('map');
      }}/>
    </AppScreen>
  );
};
