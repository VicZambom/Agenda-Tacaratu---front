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

// Em desenvolvimento, o site público lê os dados de exemplo e o que a equipe
// salvou no painel (mock no navegador), para ver as mudanças na hora.
const props =
  import.meta.env.DEV && !Painel
    ? {
        ...(await import('./dev/agenda')).dados,
        ...(await import('./dev/site')).dados,
      }
    : {};

createRoot(document.getElementById('root')!).render(
  <StrictMode>{Painel ? <Painel /> : <App {...props} />}</StrictMode>,
);
