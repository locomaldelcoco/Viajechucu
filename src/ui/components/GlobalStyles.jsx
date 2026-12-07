const _ANIM = `
  @keyframes shake {
    0%,100% { transform: translateX(0) rotate(0deg); }
    15%      { transform: translateX(-5px) rotate(-1.5deg); }
    30%      { transform: translateX(5px)  rotate(1.5deg); }
    45%      { transform: translateX(-4px); }
    60%      { transform: translateX(4px); }
    78%      { transform: translateX(-2px); }
    92%      { transform: translateX(2px); }
  }
  @keyframes tap {
    0%   { transform: scale(1); }
    45%  { transform: scale(0.91); }
    100% { transform: scale(1); }
  }
  @keyframes caret { 0%,50% { opacity: 1 } 51%,100% { opacity: 0 } }
  @keyframes pulseRing {
    0%   { transform: scale(1);   opacity: 0.7; }
    100% { transform: scale(2.6); opacity: 0;   }
  }
  @keyframes pinFloat {
    0%,100% { transform: translate(-50%,-100%) translateY(0px); }
    50%     { transform: translate(-50%,-100%) translateY(-6px); }
  }
  @keyframes routeFlow {
    from { stroke-dashoffset: 32; }
    to   { stroke-dashoffset: 0;  }
  }
  input, textarea { transition: border-color 0.15s, box-shadow 0.15s; }
  input:focus, textarea:focus { outline: none; border-color: #1565C0 !important; box-shadow: 0 0 0 3px rgba(21,101,192,0.12); }
`;

export const GlobalStyles = () => <style>{_ANIM}</style>;
