import React from 'react';
import { Icon } from './Icon';
import { PAL } from '../theme';

// minDate: first selectable day (defaults to today). fixedStart: the start can't change; taps set the end.
export const DateRangePicker = ({ startDate, endDate, onChange, minDate = null, fixedStart = null }) => {
  const now = new Date();

  const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const fmt = (d) => {
    const ms = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    return `${d.getDate()} ${ms[d.getMonth()]} ${d.getFullYear()}`;
  };
  const parse = (str) => {
    if (!str) return null;
    const ms = {ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,oct:9,nov:10,dic:11};
    const [d,m,y] = str.toLowerCase().split(' ');
    return new Date(+y, ms[m], +d);
  };

  const startD = parse(startDate);
  const endD   = parse(endDate);
  const firstMonth = startD && startD > now ? startD : now;
  const [yr, setYr]  = React.useState(firstMonth.getFullYear());
  const [mo, setMo]  = React.useState(firstMonth.getMonth());
  const min = minDate || now;

  const days   = new Date(yr, mo+1, 0).getDate();
  // Monday-first: (getDay()+6)%7
  const offset = (new Date(yr, mo, 1).getDay() + 6) % 7;
  const cells  = Array(offset).fill(null).concat(Array.from({length:days},(_,i)=>i+1));

  const dateOf = (d) => new Date(yr, mo, d);

  const isStart  = (d) => startD && dateOf(d).toDateString() === startD.toDateString();
  const isEnd    = (d) => endD   && dateOf(d).toDateString() === endD.toDateString();
  const inRange  = (d) => startD && endD && dateOf(d) > startD && dateOf(d) < endD;
  const isPast   = (d) => dateOf(d) < new Date(min.getFullYear(), min.getMonth(), min.getDate());

  const handleDay = (d) => {
    if (isPast(d)) return;
    const clicked = dateOf(d);
    if (fixedStart) {
      if (clicked >= parse(fixedStart)) onChange({ startDate: fixedStart, endDate: fmt(clicked) });
      return;
    }
    if (!startD || (startD && endD)) {
      onChange({ startDate: fmt(clicked), endDate: '' });
    } else {
      if (clicked < startD) onChange({ startDate: fmt(clicked), endDate: '' });
      else onChange({ startDate, endDate: fmt(clicked) });
    }
  };

  const prev = () => mo === 0 ? (setYr(y=>y-1), setMo(11)) : setMo(m=>m-1);
  const next = () => mo === 11 ? (setYr(y=>y+1), setMo(0))  : setMo(m=>m+1);

  return (
    <div style={{ background:PAL.white, borderRadius:16, padding:'14px 12px', border:`1px solid ${PAL.line}`, boxShadow:'0 4px 16px rgba(0,0,0,0.08)' }}>
      {/* Nav */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
        <div onClick={prev} style={{ width:30, height:30, borderRadius:8, background:PAL.bg, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="chevL" size={16} color={PAL.ink}/>
        </div>
        <span style={{ fontSize:14, fontWeight:700 }}>{MONTHS[mo]} {yr}</span>
        <div onClick={next} style={{ width:30, height:30, borderRadius:8, background:PAL.bg, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
          <Icon name="chevR" size={16} color={PAL.ink}/>
        </div>
      </div>
      {/* Headers L M M J V S D */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', marginBottom:4 }}>
        {['L','M','M','J','V','S','D'].map((h,i) => (
          <div key={i} style={{ textAlign:'center', fontSize:10, fontWeight:700, color:PAL.inkSoft, padding:'3px 0' }}>{h}</div>
        ))}
      </div>
      {/* Days */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:2 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i}/>;
          const sel = isStart(d) || isEnd(d);
          const rng = inRange(d);
          const past = isPast(d);
          return (
            <div key={i} onClick={() => handleDay(d)} style={{
              textAlign:'center', padding:'7px 0', cursor: past ? 'default' : 'pointer',
              borderRadius: sel ? 9 : (rng ? 0 : 9),
              background: sel ? PAL.primary : (rng ? PAL.primarySoft : 'transparent'),
              color: past ? PAL.line : (sel ? '#fff' : (rng ? PAL.primary : PAL.ink)),
              fontWeight: sel ? 700 : 400,
              fontSize: 13,
            }}>{d}</div>
          );
        })}
      </div>
      {/* Summary */}
      {(startDate || endDate) && (
        <div style={{ marginTop:10, padding:'8px 10px', background:PAL.primarySoft, borderRadius:10, fontSize:12, color:PAL.primaryInk, fontWeight:500 }}>
          {startDate && <span>Del <b>{startDate}</b></span>}
          {endDate   && <span> al <b>{endDate}</b></span>}
          {startDate && !endDate && <span style={{ color:PAL.inkSoft }}> — Elegí la fecha de regreso</span>}
        </div>
      )}
    </div>
  );
};
