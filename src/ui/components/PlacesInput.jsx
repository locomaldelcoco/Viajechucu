import React from 'react';
import { Icon } from './Icon';
import { PAL } from '../theme';

export const PlacesInput = ({ value, onChange, placeholder, inputStyle }) => {
  const [query, setQuery]     = React.useState(value || '');
  const [results, setResults] = React.useState([]);
  const [busy, setBusy]       = React.useState(false);
  const [open, setOpen]       = React.useState(false);
  const timer = React.useRef(null);

  const search = (q) => {
    clearTimeout(timer.current);
    if (!q || q.length < 3) { setResults([]); return; }
    timer.current = setTimeout(async () => {
      setBusy(true);
      try {
        const res  = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=6&accept-language=es`);
        const data = await res.json();
        setResults(data.map(r => r.display_name.split(',').slice(0, 2).join(',').trim()));
      } catch { /* no suggestions */ } finally { setBusy(false); }
    }, 500);
  };

  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <input
          style={inputStyle}
          placeholder={placeholder}
          value={query}
          onChange={e => { setQuery(e.target.value); onChange(e.target.value); setOpen(true); search(e.target.value); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
        />
        {busy && <div style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', fontSize:18, color:PAL.inkSoft }}>…</div>}
      </div>
      {open && results.length > 0 && (
        <div style={{ position:'absolute', top:'100%', left:0, right:0, background:'#fff', borderRadius:14, border:`1px solid ${PAL.line}`, boxShadow:'0 8px 28px rgba(0,0,0,0.14)', zIndex:200, overflow:'hidden', marginTop:4 }}>
          {results.map((r, i) => (
            <div key={i} onMouseDown={() => { setQuery(r); onChange(r); setResults([]); setOpen(false); }}
              style={{ padding:'11px 14px', fontSize:13, cursor:'pointer', borderBottom: i < results.length-1 ? `1px solid ${PAL.line}` : 'none', display:'flex', alignItems:'center', gap:10, background:'#fff' }}>
              <Icon name="pin" size={14} color={PAL.orange}/>
              <span style={{ flex:1, minWidth:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
