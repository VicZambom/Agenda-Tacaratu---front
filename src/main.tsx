import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Ordem importante: tokens da marca -> estilos globais -> modos de acessibilidade.
import './styles/tokens.css';
import './styles/global.css';
import './styles/accessibility.css';
import App from './App.tsx';

const props = import.meta.env.DEV ? (await import('./dev/agenda')).dados : {};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App {...props} />
  </StrictMode>,
);
