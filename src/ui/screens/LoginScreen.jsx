import React from 'react';
import { signInWithGoogle } from '../../data/auth';
import { Icon } from '../components/Icon';
import { InstallBanner } from '../components/InstallBanner';
import { AppScreen } from '../components/AppScreen';
import { PAL } from '../theme';

export const LoginScreen = ({ invited = false }) => {
  const [loading, setLoading] = React.useState(false);
  const [error, setError]     = React.useState(null);

  const handleGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch {
      setError('No se pudo iniciar sesión. Intentá de nuevo.');
      setLoading(false);
    }
  };

  return (
    <AppScreen bg={PAL.bg}>
      {/* Header and features scroll on short screens; the sign-in button stays visible. */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ background: PAL.primary, padding: '60px 32px 80px', position: 'relative', overflow: 'hidden', flexShrink: 0, zIndex: 0 }}>
        <div style={{ position: 'absolute', right: -60, top: -60, width: 220, height: 220, borderRadius: '50%', background: PAL.accent, opacity: 0.18, pointerEvents: 'none', zIndex: -1 }}/>
        <div style={{ position: 'absolute', left: -40, bottom: -40, width: 160, height: 160, borderRadius: '50%', background: '#fff', opacity: 0.06, pointerEvents: 'none', zIndex: -1 }}/>
        <div style={{ width: 72, height: 72, borderRadius: 22, overflow: 'hidden', marginBottom: 24, boxShadow: '0 8px 24px rgba(0,0,0,0.18)', flexShrink: 0 }}>
          <img src="https://github.com/locomaldelcoco.png" referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}/>
        </div>
        <div style={{ fontSize: 34, fontWeight: 800, color: '#fff', letterSpacing: -0.8, lineHeight: 1.1 }}>Viajechucu</div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4, fontWeight: 500, letterSpacing: 0.2 }}>@locomaldelcoco</div>
        <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 10, fontWeight: 500 }}>Planificá viajes en grupo,<br/>sin el caos.</div>
      </div>

      {/* Features */}
      <div style={{ flex: '1 0 auto', padding: '36px 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {[
          { icon: 'calendar', text: 'Armá el itinerario entre todos' },
          { icon: 'heart',    text: 'Votá las actividades del grupo' },
          { icon: 'users',    text: 'Coordiná sin llenar el WhatsApp' },
        ].map((f, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: PAL.primarySoft, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon name={f.icon} size={22} color={PAL.primary}/>
            </div>
            <span style={{ fontSize: 14, color: PAL.inkSoft, fontWeight: 500 }}>{f.text}</span>
          </div>
        ))}
      </div>

      </div>

      {/* Login button */}
      <div style={{ padding: '0 24px 32px', display: 'flex', flexDirection: 'column', gap: 12, flexShrink: 0 }}>
        {invited ? (
          <div style={{ background: PAL.primarySoft, borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Icon name="users" size={20} color={PAL.primary}/>
            <div style={{ fontSize: 13, color: PAL.primaryDeep, lineHeight: 1.4 }}>
              <b>Te invitaron a un viaje.</b><br/>Iniciá sesión para unirte.
            </div>
          </div>
        ) : <InstallBanner />}
        {error && <div style={{ fontSize: 12, color: PAL.red, textAlign: 'center', fontWeight: 600 }}>{error}</div>}
        <div onClick={loading ? undefined : handleGoogle} style={{
          background: loading ? PAL.bg : PAL.white,
          border: `1.5px solid ${PAL.line}`,
          borderRadius: 16, padding: '15px 20px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
          cursor: loading ? 'default' : 'pointer',
          boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        }}>
          {!loading && (
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          )}
          <span style={{ fontSize: 15, fontWeight: 700, color: loading ? PAL.inkSoft : PAL.ink }}>
            {loading ? 'Iniciando sesión…' : 'Continuar con Google'}
          </span>
        </div>
        <div style={{ fontSize: 11, color: PAL.inkSoft, textAlign: 'center', lineHeight: 1.5 }}>
          Al continuar aceptás que tus datos se<br/>usen para planificar viajes con tu grupo.
        </div>
      </div>
    </AppScreen>
  );
};
