import { Icon } from '../components/Icon';
import { tripPermissions } from '../../domain/permissions';
import { AppScreen } from '../components/AppScreen';
import { TabBar } from '../components/TabBar';
import { PAL } from '../theme';

export const MapScreen = ({ navigate = () => {}, currentTrip = null, currentUser = null }) => {
  const destination = currentTrip?.destination || currentTrip?.name || '';
  const mapSrc = destination
    ? `https://maps.google.com/maps?q=${encodeURIComponent(destination)}&output=embed&z=13`
    : null;

  return (
    <AppScreen bg={PAL.bg}>
      {/* Header */}
      <div style={{ padding:'20px 20px 12px', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:20, fontWeight:800, letterSpacing:-0.5 }}>Mapa</div>
          {destination && (
            <div style={{ fontSize:12, color:PAL.inkSoft, marginTop:1, display:'flex', alignItems:'center', gap:4 }}>
              <Icon name="pin" size={12} color={PAL.orange}/>
              {destination}
            </div>
          )}
        </div>
      </div>

      {/* Mapa iframe */}
      <div style={{ flex:1, minHeight:0, padding:'0 16px 16px' }}>
        <div style={{ height:'100%', borderRadius:20, overflow:'hidden', boxShadow:'0 4px 20px rgba(0,0,0,0.18)' }}>
          {mapSrc ? (
            <iframe
              src={mapSrc}
              style={{ width:'100%', height:'100%', border:'none', display:'block' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          ) : (
          <div style={{ height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10, color:PAL.inkSoft }}>
            <Icon name="map" size={40} color={PAL.line}/>
            <div style={{ fontSize:13 }}>Sin destino definido</div>
          </div>
          )}
        </div>
      </div>

      <TabBar active="map" canPropose={tripPermissions(currentTrip, currentUser?.uid).canPropose} onTab={k => {
        if (k === 'home')  navigate('home');
        if (k === 'plan')  navigate('type-pick');
        if (k === 'group') navigate('group');
        if (k === 'me')    navigate('profile');
      }}/>
    </AppScreen>
  );
};
