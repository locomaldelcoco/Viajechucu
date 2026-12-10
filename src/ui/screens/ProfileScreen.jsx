import React from 'react';
import { getActivities } from '../../data/activityRepository';
import { fbSignOut } from '../../data/auth';
import { leaveTrip, LEAVE_BLOCK_MESSAGE } from '../../application/leaveTrip';
import { leaveBlockReason, LEAVE_BLOCK, tripPermissions } from '../../domain/permissions';
import { memberCount as countMembers, nextAdminAfterLeave } from '../../domain/trip';
import { tripTheme } from '../../domain/tripTheme';
import { themeById } from '../themes';
import { Icon } from '../components/Icon';
import { AppScreen } from '../components/AppScreen';
import { TabBar } from '../components/TabBar';
import { Tap } from '../components/Tap';
import { PAL } from '../theme';

export const ProfileScreen = ({ navigate = () => {}, currentUser = null, currentTrip = null, trips = [], onLeaveTrip = () => {} }) => {
  const displayName = currentUser?.displayName || 'Viajero';
  const photoURL    = currentUser?.photoURL    || null;
  const initial     = displayName.charAt(0).toUpperCase();
  const [activityCount, setActivityCount] = React.useState(null);
  const [confirmLeave, setConfirmLeave]   = React.useState(false);
  const [leaving, setLeaving]             = React.useState(false);
  const [leaveError, setLeaveError]       = React.useState(null);

  React.useEffect(() => {
    if (!currentTrip?.id) return;
    getActivities(currentTrip.id)
      .then(acts => setActivityCount(acts.length))
      .catch(() => setActivityCount(0));
  }, [currentTrip?.id]);

  const memberCount = countMembers(currentTrip);
  const tripDates   = [currentTrip?.startDate, currentTrip?.endDate].filter(Boolean).join(' — ');
  const leaveBlock  = leaveBlockReason(currentTrip, currentUser?.uid);
  const heir        = currentTrip?.members?.[nextAdminAfterLeave(currentTrip, currentUser?.uid)];

  const handleLeave = async () => {
    setLeaving(true);
    setLeaveError(null);
    try {
      await leaveTrip(currentTrip, currentUser.uid);
      await onLeaveTrip();
    } catch(e) {
      setLeaveError(e.message || 'No se pudo salir del viaje. Intentá de nuevo.');
      setLeaving(false);
    }
  };

  return (
    <AppScreen bg={PAL.bg}>
      {/* Portada + avatar superpuesto */}
      <div style={{ position: 'relative', flexShrink: 0, marginBottom: 48 }}>
        <div style={{ height: 130, background: `linear-gradient(135deg, ${PAL.primaryDeep}, ${PAL.primary})`, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', right: -30, top: -30, width: 140, height: 140, borderRadius: '50%', background: PAL.accent, opacity: 0.22 }}/>
          <div style={{ position: 'absolute', left: -20, bottom: -20, width: 100, height: 100, borderRadius: '50%', background: '#fff', opacity: 0.07 }}/>
        </div>
        <div style={{ position: 'absolute', bottom: -43, left: 22 }}>
          {photoURL ? (
            <img src={photoURL} referrerPolicy="no-referrer" alt={displayName} style={{ width: 86, height: 86, borderRadius: '50%', border: `4px solid ${PAL.bg}`, objectFit: 'cover', boxShadow: '0 6px 18px rgba(0,0,0,0.18)' }}/>
          ) : (
            <div style={{ width: 86, height: 86, borderRadius: '50%', background: PAL.accent, border: `4px solid ${PAL.bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 34, fontWeight: 800, color: '#fff', boxShadow: '0 6px 18px rgba(0,0,0,0.18)' }}>
              {initial}
            </div>
          )}
        </div>
      </div>

      {/* Nombre */}
      <div style={{ padding: '0 24px 0', flexShrink: 0 }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>{displayName}</div>
        <div style={{ fontSize: 13, color: PAL.inkSoft, marginTop: 2 }}>{currentUser?.email || ''}</div>
      </div>

      {/* Contenido */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 20px 8px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Viajes */}
        {currentTrip && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: PAL.inkSoft, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Viajes</div>
            <div onClick={() => navigate('trips')} style={{ background: PAL.white, borderRadius: 14, padding: '11px 14px', border: `1px solid ${PAL.line}`, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: PAL.green, flexShrink: 0 }}/>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{currentTrip.name}</div>
                <div style={{ fontSize: 11, color: PAL.inkSoft, marginTop: 1 }}>
                  {[tripDates, `${memberCount} viajero${memberCount !== 1 ? 's' : ''}`, activityCount !== null ? `${activityCount} actividades` : null].filter(Boolean).join(' · ')}
                </div>
              </div>
              <Icon name="chevR" size={16} color={PAL.inkSoft}/>
            </div>
            <Tap>
              <div onClick={() => navigate('trips')} style={{ marginTop: 8, background: PAL.white, borderRadius: 14, padding: '12px 14px', border: `1px solid ${PAL.line}`, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: PAL.primarySoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name="map" size={17} color={PAL.primary}/>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Mis viajes</div>
                  <div style={{ fontSize: 11, color: PAL.inkSoft, marginTop: 1 }}>
                    {trips.length} viaje{trips.length !== 1 ? 's' : ''} · en curso, planificados e historial
                  </div>
                </div>
                <Icon name="chevR" size={16} color={PAL.inkSoft}/>
              </div>
            </Tap>
          </div>
        )}

        {/* Tema del viaje */}
        {currentTrip && (() => {
          const theme   = themeById(tripTheme(currentTrip));
          const canEdit = tripPermissions(currentTrip, currentUser?.uid).canEditTripInfo;
          return (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: PAL.inkSoft, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Apariencia</div>
              <div onClick={canEdit ? () => navigate('trip-theme') : undefined} style={{ background: PAL.white, borderRadius: 14, padding: '12px 14px', border: `1px solid ${PAL.line}`, display: 'flex', alignItems: 'center', gap: 12, cursor: canEdit ? 'pointer' : 'default' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: PAL.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 18 }}>
                  {theme.flag}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Tema del viaje · {theme.name}</div>
                  <div style={{ fontSize: 11, color: PAL.inkSoft, marginTop: 1 }}>
                    {canEdit ? 'Elegí los colores que ve todo el grupo' : 'Lo elige un admin del viaje'}
                  </div>
                </div>
                {canEdit && <Icon name="chevR" size={16} color={PAL.inkSoft}/>}
              </div>
            </div>
          );
        })()}

        {/* Cuenta */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: PAL.inkSoft, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Cuenta</div>
          <div style={{ background: PAL.white, borderRadius: 16, border: `1px solid ${PAL.line}`, overflow: 'hidden' }}>
            <Tap>
              <div onClick={() => fbSignOut()} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', cursor: 'pointer' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: PAL.redSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name="cross" size={17} color={PAL.red}/>
                </div>
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: PAL.red }}>Cerrar sesión</span>
              </div>
            </Tap>
          </div>
        </div>

        {/* Feedback */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: PAL.inkSoft, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Comunidad</div>
          <div style={{ background: PAL.white, borderRadius: 16, border: `1px solid ${PAL.line}`, overflow: 'hidden' }}>
            <Tap>
              <div onClick={() => window.open('https://github.com/locomaldelcoco/Viajechucu/issues/new?labels=bug&title=[Bug]%20', '_blank')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', borderBottom: `1px solid ${PAL.line}`, cursor: 'pointer' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: PAL.redSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name="cross" size={17} color={PAL.red}/>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Reportar un problema</div>
                  <div style={{ fontSize: 11, color: PAL.inkSoft, marginTop: 1 }}>Abre un issue en GitHub</div>
                </div>
                <Icon name="chevR" size={15} color={PAL.inkSoft}/>
              </div>
            </Tap>
            <Tap>
              <div onClick={() => window.open('https://github.com/locomaldelcoco/Viajechucu/issues/new?labels=enhancement&title=[Sugerencia]%20', '_blank')} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 16px', cursor: 'pointer' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: PAL.primarySoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name="plus" size={17} color={PAL.primary}/>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>Sugerir una mejora</div>
                  <div style={{ fontSize: 11, color: PAL.inkSoft, marginTop: 1 }}>Tu idea puede ser la próxima feature</div>
                </div>
                <Icon name="chevR" size={15} color={PAL.inkSoft}/>
              </div>
            </Tap>
          </div>
        </div>

        {/* Salir del viaje */}
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: PAL.inkSoft, textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 10 }}>Viaje</div>
          {leaveBlock ? (
            <div style={{ background: PAL.white, borderRadius: 16, border: `1px solid ${PAL.line}`, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: PAL.redSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name={leaveBlock === LEAVE_BLOCK.FINISHED ? 'clock' : 'users'} size={17} color={PAL.red}/>
              </div>
              <span style={{ flex: 1, fontSize: 13, color: PAL.inkSoft, lineHeight: 1.4 }}>{LEAVE_BLOCK_MESSAGE[leaveBlock]}</span>
            </div>
          ) : confirmLeave ? (
            <div style={{ background: PAL.white, borderRadius: 16, border: `1.5px solid ${PAL.red}`, padding: '14px 16px' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: PAL.ink, marginBottom: 4 }}>
                {memberCount <= 1 ? '¿Eliminar el viaje?' : '¿Salir del viaje?'}
              </div>
              <div style={{ fontSize: 12, color: PAL.inkSoft, marginBottom: 12, lineHeight: 1.4 }}>
                {memberCount <= 1
                  ? 'Sos el único miembro. El viaje se eliminará.'
                  : `Ya no vas a poder ver ni editar este viaje.${heir ? ` ${heir.name} pasa a ser admin.` : ''}`}
              </div>
              {leaveError && <div style={{ fontSize: 12, color: PAL.red, marginBottom: 10, fontWeight: 600 }}>{leaveError}</div>}
              <div style={{ display: 'flex', gap: 8 }}>
                <div onClick={leaving ? undefined : handleLeave} style={{ flex: 1, background: PAL.red, color: '#fff', borderRadius: 10, padding: '10px', textAlign: 'center', fontWeight: 700, fontSize: 13, cursor: leaving ? 'default' : 'pointer', opacity: leaving ? 0.6 : 1 }}>
                  {leaving ? 'Saliendo…' : memberCount <= 1 ? 'Eliminar' : 'Salir'}
                </div>
                <div onClick={() => { setConfirmLeave(false); setLeaveError(null); }} style={{ flex: 1, background: PAL.bg, border: `1px solid ${PAL.line}`, borderRadius: 10, padding: '10px', textAlign: 'center', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                  Cancelar
                </div>
              </div>
            </div>
          ) : (
            <Tap>
              <div onClick={() => setConfirmLeave(true)} style={{ background: PAL.white, borderRadius: 16, border: `1px solid ${PAL.line}`, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: PAL.redSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon name="back" size={17} color={PAL.red}/>
                </div>
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: PAL.red }}>Salir del viaje</span>
              </div>
            </Tap>
          )}
        </div>

      </div>

      <TabBar active="me" canPropose={tripPermissions(currentTrip, currentUser?.uid).canPropose} onTab={k => {
        if (k === 'home')  navigate('home');
        if (k === 'plan')  navigate('type-pick');
        if (k === 'group') navigate('group');
        if (k === 'map')   navigate('map');
      }}/>
    </AppScreen>
  );
};
