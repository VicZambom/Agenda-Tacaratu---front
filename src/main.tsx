import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Ordem importante: primeiro carregamos os tokens do Design System e depois os estilos globais.
import './styles/tokens.css';
import './styles/global.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
