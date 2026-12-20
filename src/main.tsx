import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Ordem importante: tokens da marca -> estilos globais -> modos de acessibilidade -> impressão.
import './styles/tokens.css';
import './styles/global.css';
import './styles/accessibility.css';
import './styles/print.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
