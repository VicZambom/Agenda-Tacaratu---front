import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Ordem importante: tokens da marca -> estilos globais -> modos de acessibilidade.
import './styles/tokens.css';
import './styles/global.css';
import './styles/accessibility.css';
import App from './App.tsx';

// Painel da equipe (/painel/...): carregado à parte, só quando é acessado.
const Painel = /^\/painel(?:\/|$)/.test(location.pathname)
  ? (await import('./routes/PainelApp')).PainelApp
  : null;

const props =
  import.meta.env.DEV && !Painel ? (await import('./dev/agenda')).dados : {};

createRoot(document.getElementById('root')!).render(
  <StrictMode>{Painel ? <Painel /> : <App {...props} />}</StrictMode>,
);
