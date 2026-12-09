import React from 'react';
import { getActivities } from '../../data/activityRepository';
import { memberCount as countMembers, tripStatus } from '../../domain/trip';
import { tripPermissions } from '../../domain/permissions';
import { Avatar, AvatarStack } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { InstallBanner } from '../components/InstallBanner';
import { Phone } from '../components/Phone';
import { ReadOnlyBanner } from '../components/ReadOnlyBanner';
import { Shake } from '../components/Shake';
import { TabBar } from '../components/TabBar';
import { Tap } from '../components/Tap';
import { TripSwitcherSheet } from '../components/TripSwitcherSheet';
import { formatTripRange, relTime, TRIP_STATUS_LABEL } from '../format';
import { PAL } from '../theme';

export const HomeScreen = ({ navigate = () => {}, currentUser = null, currentTrip = null, trips = [], onSelectTrip = () => {} }) => {
  const firstName   = currentUser?.displayName?.split(' ')[0] || 'viajero';
  const userPhoto   = currentUser?.photoURL || currentUser?.providerData?.[0]?.photoURL || null;
  const [activityCount, setActivityCount] = React.useState(null);
  const [recentActs, setRecentActs]       = React.useState(null);
  const [showSwitcher, setShowSwitcher]   = React.useState(false);
  const canSwitch = trips.length >= 2;
  const perms     = tripPermissions(currentTrip, currentUser?.uid);

  React.useEffect(() => {
    if (!currentTrip?.id) return;
    setActivityCount(null);
    setRecentActs(null);
    getActivities(currentTrip.id)
      .then(acts => {
        setActivityCount(acts.length);
        const sorted = acts
          .filter(a => a.createdAt)
          .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
          .slice(0, 3);
        setRecentActs(sorted);
      })
      .catch(() => { setActivityCount(0); setRecentActs([]); });
  }, [currentTrip?.id]);

  const tripName    = currentTrip?.name        || 'Mi viaje';
  const tripDest    = currentTrip?.destination || '';

  const tripDates   = formatTripRange(currentTrip?.startDate, currentTrip?.endDate);
  const memberCount = countMembers(currentTrip);
  const statusLabel = currentTrip ? TRIP_STATUS_LABEL[tripStatus(currentTrip)] : '';
  const memberNames = Object.values(currentTrip?.members || {})
    .filter(m => m.name !== currentUser?.displayName)
    .slice(0, 3)
    .map(m => m.name.split(' ')[0])
    .join(', ');
  // Build avatar people from trip members
  const COLORS = ['#FF6B35','#1FA2D8','#F4B941','#2E9E6A','#9C6FDE','#E94B7D'];
  const tripPeople = Object.entries(currentTrip?.members || {}).map(([uid, m], i) => ({
    id: uid, name: m.name, photoURL: m.photoURL, initial: m.name.charAt(0).toUpperCase(),
    color: COLORS[i % COLORS.length], me: uid === currentUser?.uid,
  }));

  return (
  <Phone>
    <div style={{
      background: PAL.blue, color: '#fff', padding: '18px 24px 70px',
      borderRadius: '0 0 28px 28px', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', right: -40, top: -40, width: 160, height: 160, borderRadius: '50%', background: PAL.orange, opacity: 0.18 }}/>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div style={{ fontSize: 13, fontWeight: 500, opacity: 0.85, letterSpacing: 0.4, textTransform: 'uppercase' }}>hola, {firstName}</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Shake>
            <div style={{ position: 'relative' }}>
              <Icon name="bell" size={22} color="#fff"/>
              <div style={{ position: 'absolute', top: -3, right: -3, width: 10, height: 10, borderRadius: '50%', background: PAL.orange, border: '2px solid #1565C0' }}/>
            </div>
          </Shake>
          <Avatar p={{ photoURL: userPhoto, initial: firstName.charAt(0).toUpperCase(), color: PAL.orange }} size={36}/>
        </div>
      </div>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.6, lineHeight: 1.1 }}>Próximos viajes</div>
      <div style={{ fontSize: 14, opacity: 0.85, marginTop: 6 }}>Planificá con tu grupo</div>
    </div>

    {/* Active trip card */}
    <div style={{ padding: '0 20px', marginTop: -52, position: 'relative' }}>
      <div style={{
        background: PAL.white, borderRadius: 22, padding: '22px 18px 18px',
        boxShadow: '0 16px 30px -12px rgba(11,42,89,0.22)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: PAL.orangeSoft, color: PAL.orangeInk, padding: '4px 10px', borderRadius: 100, fontSize: 11, fontWeight: 700, letterSpacing: 0.3, textTransform: 'uppercase' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: PAL.orange }}/>
              {statusLabel}
            </div>
            <div
              onClick={canSwitch ? () => setShowSwitcher(true) : undefined}
              style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, cursor: canSwitch ? 'pointer' : 'default' }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.3 }}>{tripName}</span>
              {canSwitch && <Icon name="chevD" size={18} color={PAL.inkSoft} stroke={2.2}/>}
            </div>
            <div style={{ fontSize: 13, color: PAL.inkSoft, marginTop: 2 }}>{[tripDates, tripDest].filter(Boolean).join(' · ')}</div>
          </div>
          <div onClick={() => navigate('trips')} style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 700, color: PAL.blueDeep, padding: '4px 0 4px 8px', cursor: 'pointer', flexShrink: 0 }}>
            Mis viajes <Icon name="chevR" size={14} color={PAL.blueDeep}/>
          </div>
        </div>

        {/* Group + planned */}
        <div style={{
          marginTop: 14, padding: '12px 14px', borderRadius: 14, background: PAL.bg,
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <AvatarStack people={tripPeople} size={30} bg={PAL.bg}/>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: PAL.ink }}>{memberCount} viajero{memberCount !== 1 ? 's' : ''}</div>
            <div style={{ fontSize: 11, color: PAL.inkSoft }}>{memberNames || 'Solo vos por ahora'}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: PAL.blueDeep, letterSpacing: -0.3 }}>{activityCount === null ? '—' : activityCount}</div>
            <div style={{ fontSize: 10, color: PAL.inkSoft, textTransform: 'uppercase', letterSpacing: 0.5 }}>actividades</div>
          </div>
        </div>

        {/* CTAs */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <Tap>
            <div onClick={() => navigate('plan')} style={{ flex: 1, background: PAL.blue, color: '#fff', borderRadius: 12, padding: '11px 12px', fontWeight: 700, fontSize: 13, textAlign: 'center', cursor: 'pointer' }}>
              Ver plan del viaje
            </div>
          </Tap>
          <Shake>
            <div style={{ background: PAL.white, border: `1px solid ${PAL.line}`, borderRadius: 12, padding: '11px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="msg" size={18} color={PAL.ink}/>
            </div>
          </Shake>
        </div>
      </div>
    </div>

    {!perms.canPropose && <ReadOnlyBanner style={{ margin: '12px 20px 0' }} />}
    <InstallBanner style={{ margin: '12px 20px 0' }} />

    {/* Recent activity in the group */}
    <div style={{ padding: '24px 24px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <div style={{ fontSize: 16, fontWeight: 700 }}>Movimientos del grupo</div>
      <div onClick={() => navigate('plan')} style={{ fontSize: 12, color: PAL.blueDeep, fontWeight: 600, cursor: 'pointer' }}>Ver plan</div>
    </div>
    <div style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: 8, flex: 1, overflow: 'hidden' }}>
      {recentActs === null ? (
        <div style={{ fontSize: 13, color: PAL.inkSoft, textAlign: 'center', paddingTop: 16 }}>Cargando…</div>
      ) : recentActs.length === 0 ? (
        <div style={{ background: PAL.white, borderRadius: 14, padding: '18px 16px', textAlign: 'center', border: `1px solid ${PAL.line}` }}>
          <div style={{ fontSize: 13, color: PAL.inkSoft }}>{perms.canPropose ? 'Todavía no hay propuestas.' : 'Este viaje no tuvo propuestas.'}</div>
          {perms.canPropose && (
            <div style={{ fontSize: 12, color: PAL.blueDeep, fontWeight: 600, marginTop: 6, cursor: 'pointer' }} onClick={() => navigate('type-pick')}>¡Sé el primero en proponer algo!</div>
          )}
        </div>
      ) : recentActs.map(act => (
        <div key={act.id} style={{
          background: PAL.white, borderRadius: 14, padding: '10px 12px',
          display: 'flex', alignItems: 'center', gap: 10, border: `1px solid ${PAL.line}`,
        }}>
          <Avatar p={{ photoURL: act.proposer?.photoURL, initial: (act.proposer?.name || '?').charAt(0).toUpperCase(), color: PAL.blue }} size={32}/>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, lineHeight: 1.35 }}>
              <b>{act.proposer?.name || 'Alguien'}</b> <span style={{ color: PAL.inkSoft }}>propuso</span> <b>{act.title}</b>
            </div>
            <div style={{ fontSize: 11, color: PAL.inkSoft, marginTop: 1 }}>{relTime(act.createdAt)}</div>
          </div>
          <div style={{
            width: 28, height: 28, borderRadius: 8, background: (act.color || PAL.green) + '22',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Icon name={act.icon || 'plus'} size={15} color={act.color || PAL.green} stroke={2.2}/>
          </div>
        </div>
      ))}
    </div>

    <TabBar active="home" canPropose={perms.canPropose} onTab={k => {
      if (k === 'plan')  navigate('type-pick');
      if (k === 'me')    navigate('profile');
      if (k === 'group') navigate('group');
      if (k === 'map')   navigate('map');
    }}/>

    {showSwitcher && (
      <TripSwitcherSheet
        trips={trips}
        currentTripId={currentTrip?.id}
        onSelect={onSelectTrip}
        onSeeAll={() => { setShowSwitcher(false); navigate('trips'); }}
        onClose={() => setShowSwitcher(false)}
      />
    )}
  </Phone>
  );
};
