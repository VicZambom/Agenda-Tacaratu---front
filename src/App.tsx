import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthProvider';
import { AppRoutes } from './routes/AppRoutes';

/**
 * Componente raiz da aplicação.
 * - BrowserRouter: controla a troca de telas pela URL.
 * - AuthProvider: guarda a sessão da equipe (painel administrativo).
 * As rotas ficam em src/routes/AppRoutes.tsx.
 */
export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
