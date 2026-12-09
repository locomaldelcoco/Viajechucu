import { Icon } from './Icon';
import { PAL } from '../theme';

export const ReadOnlyBanner = ({ style = {} }) => (
  <div style={{ display:'flex', alignItems:'center', gap:12, background:PAL.white, border:`1px solid ${PAL.line}`, borderRadius:14, padding:'11px 14px', ...style }}>
    <div style={{ width:32, height:32, borderRadius:10, background:PAL.bg, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
      <Icon name="clock" size={17} color={PAL.inkSoft}/>
    </div>
    <div style={{ flex:1 }}>
      <div style={{ fontSize:13, fontWeight:700, color:PAL.ink }}>Viaje finalizado · solo lectura</div>
      <div style={{ fontSize:11, color:PAL.inkSoft, marginTop:1 }}>Podés consultarlo, pero ya no se puede modificar.</div>
    </div>
  </div>
);
