import React from 'react';
import { onAuthChange } from '../data/auth';
import { getUserTrip, getTrip } from '../data/tripRepository';
import { subscribeToActivities } from '../data/activityRepository';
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

const shell = { minHeight:'100dvh', background:'#1b2030', display:'flex', alignItems:'center', justifyContent:'center' };

export const App = () => {
  const [screen, setScreen]           = React.useState('home');
  const [navParams, setNavParams]     = React.useState({});
  const [authUser, setAuthUser]       = React.useState(undefined);
  const [currentTrip, setCurrentTrip] = React.useState(undefined);

  React.useEffect(() => {
    return onAuthChange(async user => {
      if (!user) { setAuthUser(null); setCurrentTrip(null); return; }
      setAuthUser(user);
      try {
        setCurrentTrip(await getUserTrip(user.uid));
      } catch(e) {
        console.error('Error cargando viaje:', e);
        setCurrentTrip(null);
      }
    });
  }, []);

  const navigate = React.useCallback((s, params = {}) => {
    setNavParams(params);
    setScreen(s);
  }, []);

  const onTripReady = React.useCallback(async (tripId) => {
    setCurrentTrip(await getTrip(tripId));
    setScreen('home');
  }, []);

  const onTripUpdate = React.useCallback(updatedTrip => {
    setCurrentTrip(updatedTrip);
  }, []);

  const onLeaveTrip = React.useCallback(() => {
    setCurrentTrip(null);
    setScreen('home');
  }, []);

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
      <LoginScreen />
    </div>
  );

  if (!currentTrip) return (
    <div style={shell}>
      <GlobalStyles />
      <NewTripScreen currentUser={authUser} onTripReady={onTripReady} />
    </div>
  );

  const views = {
    home:              <HomeScreen navigate={navigate} currentUser={authUser} currentTrip={currentTrip} />,
    plan:              <PlanScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} onTripUpdate={onTripUpdate} />,
    'type-pick':       <ActivityTypeScreen navigate={navigate} currentTrip={currentTrip} />,
    form:              <ActivityFormScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} {...navParams} />,
    profile:           <ProfileScreen navigate={navigate} currentUser={authUser} currentTrip={currentTrip} onLeaveTrip={onLeaveTrip} />,
    group:             <GroupScreen navigate={navigate} currentUser={authUser} currentTrip={currentTrip} onTripUpdate={onTripUpdate} />,
    'activity-detail': <ActivityDetailScreen navigate={navigate} currentTrip={currentTrip} currentUser={authUser} {...navParams} />,
    map:               <MapScreen navigate={navigate} currentTrip={currentTrip} />,
  };

  return (
    <div style={shell}>
      <GlobalStyles />
      {views[screen]}
    </div>
  );
};
