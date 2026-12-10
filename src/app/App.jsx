import React from 'react';
import { onAuthChange } from '../data/auth';
import { subscribeToActivities } from '../data/activityRepository';
import { loadMyTrips } from '../application/loadMyTrips';
import { selectCurrentTrip } from '../application/selectCurrentTrip';
import { joinTrip } from '../application/joinTrip';
import { readInviteCode, clearInviteCode } from '../ui/inviteLink';
import { GlobalStyles } from '../ui/components/GlobalStyles';
import { LoginScreen } from '../ui/screens/LoginScreen';
import { NewTripScreen } from '../ui/screens/NewTripScreen';
import { HomeScreen } from '../ui/screens/HomeScreen';
import { PlanScreen } from '../ui/screens/PlanScreen';
import { ActivityTypeScreen } from '../ui/screens/ActivityTypeScreen';
import { ActivityFormScreen } from '../ui/screens/ActivityFormScreen';
import { ProfileScreen } from '../ui/screens/ProfileScreen';
import { GroupScreen } from '../ui/screens/GroupScreen';
import { ActivityDetailScreen } from '../ui/screens/ActivityDetailScreen';
import { MapScreen } from '../ui/screens/MapScreen';
import { TripsScreen } from '../ui/screens/TripsScreen';
import { TripDatesScreen } from '../ui/screens/TripDatesScreen';
import { TripInfoScreen } from '../ui/screens/TripInfoScreen';
import { TripThemeScreen } from '../ui/screens/TripThemeScreen';
import { applyTheme } from '../ui/themes';
import { tripTheme } from '../domain/tripTheme';

const shell = { minHeight:'100dvh', background:'#1b2030', display:'flex', alignItems:'center', justifyContent:'center' };

export const App = () => {
  const [screen, setScreen]           = React.useState('home');
  const [navParams, setNavParams]     = React.useState({});
  const [authUser, setAuthUser]       = React.useState(undefined);
  const [trips, setTrips]             = React.useState([]);
  const [currentTrip, setCurrentTrip] = React.useState(undefined);
  const [inviteError, setInviteError] = React.useState(null);
  const pendingInvite = React.useRef(readInviteCode());

  const loadTrips = React.useCallback(async uid => {
    try {
      const result = await loadMyTrips(uid);
      setTrips(result.trips);
      setCurrentTrip(result.currentTrip);
    } catch(e) {
      console.error('Error cargando viajes:', e);
      setTrips([]);
      setCurrentTrip(null);
    }
  }, []);

  React.useEffect(() => {
    return onAuthChange(async user => {
      if (!user) { setAuthUser(null); setTrips([]); setCurrentTrip(null); return; }
      setCurrentTrip(undefined);
      setAuthUser(user);
      // Join before loading trips, so the invited trip is in the list and becomes the current one.
      const code = pendingInvite.current;
      if (code) {
        pendingInvite.current = null;
        clearInviteCode();
        try {
          await joinTrip(code, user);
        } catch (e) {
          setInviteError({ code, message: e.message || 'No se pudo unir al viaje.' });
          setScreen('new-trip');
        }
      }
      await loadTrips(user.uid);
    });
  }, [loadTrips]);

  const navigate = React.useCallback((s, params = {}) => {
    setNavParams(params);
    setScreen(s);
  }, []);

  const onTripReady = React.useCallback(async () => {
    setInviteError(null);
    await loadTrips(authUser.uid);
    setScreen('home');
  }, [authUser?.uid, loadTrips]);

  const onSelectTrip = React.useCallback(async tripId => {
    await selectCurrentTrip(authUser.uid, tripId);
    setCurrentTrip(trips.find(t => t.id === tripId));
    setScreen('home');
  }, [authUser?.uid, trips]);

  const onTripUpdate = React.useCallback(updatedTrip => {
    setCurrentTrip(updatedTrip);
    setTrips(ts => ts.map(t => t.id === updatedTrip.id ? updatedTrip : t));
  }, []);

  const onLeaveTrip = React.useCallback(async () => {
    await loadTrips(authUser.uid);
    setScreen('home');
  }, [authUser?.uid, loadTrips]);

  // The app takes the current trip's colors; without a trip it uses the original theme.
  const activeTheme = tripTheme(currentTrip);
  React.useEffect(() => { applyTheme(activeTheme); }, [activeTheme]);

  React.useEffect(() => {
    if (!authUser || !currentTrip?.id) return;
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [authUser?.uid, currentTrip?.id]);

  React.useEffect(() => {
    if (!currentTrip?.id || !authUser?.uid) return;
    let initialized = false;
    const unsub = subscribeToActivities(currentTrip.id, changes => {
      // The first snapshot replays every existing activity; only later ones are new.
      if (!initialized) { initialized = true; return; }
      changes
        .filter(c => c.type === 'added')
        .forEach(c => {
          const act = c.doc.data();
          if (act.proposer?.uid === authUser.uid) return;
          if (!('Notification' in window) || Notification.permission !== 'granted') return;
          const title = `${act.proposer?.name || 'Alguien'} propuso una actividad`;
          const opts  = { body: act.title, icon: '/icon-192.png', badge: '/icon-192.png' };
          if (navigator.serviceWorker?.controller) {
            navigator.serviceWorker.ready.then(reg => reg.showNotification(title, opts));
          } else {
            new Notification(title, opts);
          }
        });
    });
    return () => unsub();
  }, [currentTrip?.id, authUser?.uid]);

  const loading = authUser === undefined || (authUser !== null && currentTrip === undefined);

  if (loading) return (
    <div style={shell}>
      <GlobalStyles />
      <div style={{ color:'#fff', opacity:0.4, fontSize:14, fontFamily:'Inter, sans-serif' }}>Cargando…</div>
    </div>
  );

  if (!authUser) return (
    <div style={shell}>
      <GlobalStyles />
      <LoginScreen invited={!!pendingInvite.current} />
    </div>
  );

  if (!currentTrip) return (
    <div style={shell}>
      <GlobalStyles />
      <NewTripScreen currentUser={authUser} onTripReady={onTripReady} invite={inviteError} />
    </div>
  );

  const views = {
    home:              <HomeScreen navigate={navigate} currentUser={authUser} currentTrip={currentTrip} trips={trips} onSelectTrip={onSelectTrip} />,
    plan:              <PlanScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} />,
    'trip-theme':      <TripThemeScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} onTripUpdate={onTripUpdate} />,
    'trip-dates':      <TripDatesScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} onTripUpdate={onTripUpdate} />,
    'trip-info':       <TripInfoScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} onTripUpdate={onTripUpdate} />,
    'type-pick':       <ActivityTypeScreen navigate={navigate} currentTrip={currentTrip} />,
    form:              <ActivityFormScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} {...navParams} />,
    profile:           <ProfileScreen navigate={navigate} currentUser={authUser} currentTrip={currentTrip} onLeaveTrip={onLeaveTrip} />,
    group:             <GroupScreen navigate={navigate} currentUser={authUser} currentTrip={currentTrip} onTripUpdate={onTripUpdate} />,
    'activity-detail': <ActivityDetailScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} {...navParams} />,
    map:               <MapScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} />,
    trips:             <TripsScreen navigate={navigate} trips={trips} currentTripId={currentTrip.id} onSelectTrip={onSelectTrip} />,
    'new-trip':        <NewTripScreen currentUser={authUser} onTripReady={onTripReady} invite={inviteError}
                         onCancel={() => { setInviteError(null); navigate('trips'); }} />,
  };

  return (
    <div style={shell}>
      <GlobalStyles />
      {views[screen]}
    </div>
  );
};
