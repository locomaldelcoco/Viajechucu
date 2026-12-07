import React from 'react';
import { PAL } from '../theme';

export const Avatar = ({ p, size = 30, ring = false, ringColor = '#fff' }) => {
  const [imgErr, setImgErr] = React.useState(false);
  const borderStyle = ring ? `2px solid ${ringColor}` : 'none';
  if (p.photoURL && !imgErr) return (
    <img src={p.photoURL} alt={p.name || p.initial}
      referrerPolicy="no-referrer"
      onError={() => setImgErr(true)}
      style={{ width:size, height:size, borderRadius:'50%', objectFit:'cover', flexShrink:0, border:borderStyle }}
    />
  );
  return (
    <div style={{
      width:size, height:size, borderRadius:'50%', background: p.color || '#888',
      color:'#fff', display:'flex', alignItems:'center', justifyContent:'center',
      fontWeight:700, fontSize:size * 0.42,
      border: borderStyle, flexShrink:0,
    }}>{p.initial}</div>
  );
};

export const AvatarStack = ({ people, size = 28, max = 4, bg = '#fff' }) => {
  const shown = people.slice(0, max);
  const extra = people.length - max;
  return (
    <div style={{ display: 'flex' }}>
      {shown.map((p, i) => (
        <div key={p.id} style={{ marginLeft: i === 0 ? 0 : -size * 0.32 }}>
          <Avatar p={p} size={size} ring ringColor={bg}/>
        </div>
      ))}
      {extra > 0 && (
        <div style={{
          marginLeft: -size * 0.32,
          width: size, height: size, borderRadius: '50%',
          background: PAL.line, color: PAL.ink,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: size * 0.4,
          border: `2px solid ${bg}`,
        }}>+{extra}</div>
      )}
    </div>
  );
};
