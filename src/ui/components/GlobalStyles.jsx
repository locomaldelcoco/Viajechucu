import { ORIGINAL_THEME, themeVar } from '../theme';

const themeVariables = Object.entries(ORIGINAL_THEME).map(([token, value]) => `${themeVar(token)}: ${value};`).join(' ');

const CSS = `
  :root { ${themeVariables} }
  html, body, #root { height: 100%; }

  .app-screen {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 480px;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    box-sizing: border-box;
    padding-top: env(safe-area-inset-top);
    padding-bottom: env(safe-area-inset-bottom);
  }
  @media (min-width: 520px) {
    .app-screen { box-shadow: 0 30px 60px -20px rgba(0,0,0,0.45); }
  }

  @keyframes tap {
    0%   { transform: scale(1); }
    45%  { transform: scale(0.91); }
    100% { transform: scale(1); }
  }

  input, textarea { transition: border-color 0.15s, box-shadow 0.15s; }
  input:focus, textarea:focus { outline: none; border-color: var(${themeVar('primary')}) !important; box-shadow: 0 0 0 3px color-mix(in srgb, var(${themeVar('primary')}) 12%, transparent); }
`;

export const GlobalStyles = () => <style>{CSS}</style>;
