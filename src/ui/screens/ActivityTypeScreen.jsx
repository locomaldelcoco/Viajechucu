import React from 'react';
import { Icon } from '../components/Icon';
import { Phone } from '../components/Phone';
import { Tap } from '../components/Tap';
import { PAL } from '../theme';

export const ActivityTypeScreen = ({ navigate = () => {}, currentTrip = null }) => {
  const [selected, setSelected] = React.useState('hike');
  const types = [
    { k: 'food', label: 'Comida', icon: 'food', color: PAL.orange },
    { k: 'hike', label: 'Excursión', icon: 'hike', color: PAL.blue },
    { k: 'mus', label: 'Cultura', icon: 'mus', color: PAL.orange },
    { k: 'bed', label: 'Alojamiento', icon: 'bed', color: PAL.blue },
    { k: 'plane', label: 'Transporte', icon: 'plane', color: PAL.orange },
    { k: 'star', label: 'Otra', icon: 'star', color: PAL.blue },
  ];
  return (
    <Phone bg={PAL.blueDeep} statusDark navDark>
      {/* dimmed plan peeks through */}
      <div style={{ flex: 1, opacity: 0.22, padding: '18px 20px', color: '#fff' }}>
        <div style={{ fontSize: 11, opacity: 0.7, fontWeight: 700, letterSpacing: 0.4 }}>PATAGONIA · VERANO</div>
        <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>Plan del viaje</div>
        <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[1,2,3].map(i => <div key={i} style={{ height: 78, background: 'rgba(255,255,255,0.12)', borderRadius: 14 }}/>)}
        </div>
      </div>

      {/* Bottom sheet */}
      <div style={{
        background: PAL.white, borderRadius: '28px 28px 0 0',
        padding: '14px 22px 22px', flexShrink: 0,
        boxShadow: '0 -20px 60px rgba(0,0,0,0.3)',
      }}>
        <div style={{ width: 44, height: 5, borderRadius: 3, background: PAL.line, margin: '0 auto 16px' }}/>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3 }}>Proponer actividad</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ fontSize: 11, color: PAL.inkSoft, fontWeight: 600 }}>1 / 3</div>
            <Tap>
              <div onClick={() => navigate('plan')} style={{ width: 32, height: 32, borderRadius: 10, background: PAL.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Icon name="cross" size={16} color="#fff" stroke={2.4}/>
              </div>
            </Tap>
          </div>
        </div>
        <div style={{ fontSize: 13, color: PAL.inkSoft, marginTop: 4, marginBottom: 16 }}>
          ¿Qué querés sumar al plan del grupo?
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          {types.map((t) => {
            const hi = selected === t.k;
            return (
              <div key={t.k} onClick={() => { setSelected(t.k); setTimeout(() => navigate('form', { actIcon: t.icon, actColor: t.color, actLabel: t.label }), 200); }} style={{
                background: hi ? PAL.blueSoft : PAL.bg,
                border: `${hi ? 2 : 1}px solid ${hi ? PAL.blue : PAL.line}`,
                borderRadius: 16, padding: '14px 10px', textAlign: 'center',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                cursor: 'pointer', transition: 'all 0.15s',
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: t.color, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon name={t.icon} size={20} color="#fff"/>
                </div>
                <span style={{ fontSize: 12, fontWeight: 600, color: hi ? PAL.blueInk : PAL.ink }}>{t.label}</span>
              </div>
            );
          })}
        </div>

        {currentTrip?.destination && (
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 8, padding: '12px 14px', background: PAL.blueSoft, borderRadius: 14 }}>
            <Icon name="sparkle" size={18} color={PAL.blue}/>
            <span style={{ fontSize: 12, color: PAL.blueInk, flex: 1 }}>
              Estás planificando <b style={{ color: PAL.blue }}>{currentTrip.destination}</b>. ¡Sumá lo que más te gusta!
            </span>
          </div>
        )}
      </div>
    </Phone>
  );
};
