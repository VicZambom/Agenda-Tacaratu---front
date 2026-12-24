import { lazy, Suspense, useCallback, useState, type ReactNode } from 'react';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { useAccessibility } from './hooks/useAccessibility';
import type { AgendaProps } from './pages/Agenda/Agenda';
import {
  vigente,
  type CampanhaPublicada,
} from './components/CampaignHero/campanha';
import { Home } from './pages/Home/Home';

import styles from './App.module.css';

// Carregamento sob demanda da tela secundária e do modal para manter o início leve.
const Agenda = lazy(() =>
  import('./pages/Agenda/Agenda').then((modulo) => ({
    default: modulo.Agenda,
  })),
);

const AuthPromptModal = lazy(() =>
  import('./components/AuthPromptModal/AuthPromptModal').then((modulo) => ({
    default: modulo.AuthPromptModal,
  })),
);

const publica: AgendaProps = {
  catalogo: { unidades: [], especialidades: [] },
  leitura: { estado: 'indisponivel' },
};
interface AppProps {
  agenda?: AgendaProps;
  campanha?: CampanhaPublicada;
  children?: ReactNode;
  linkConta?: string;
}
export function App({
  agenda = publica,
  campanha,
  children,
  linkConta,
}: AppProps) {
  const controles = useAccessibility();
  const [acesso, setAcesso] = useState(false);
  const fechar = useCallback(() => setAcesso(false), []);
  const interna = /^\/agenda(?:\/[^/]+)?\/?$/.test(location.pathname);
  return (
    <div className={styles.page}>
      <Header
        controlesAcessibilidade={controles}
        onAbrirAcesso={() => setAcesso(true)}
      />
      <main id="conteudo-principal" tabIndex={-1} className={styles.main}>
        {children ??
          (interna ? (
            <Suspense
              fallback={
                <div
                  className={styles.loading}
                  role="status"
                  aria-live="polite"
                >
                  Carregando a agenda de serviços…
                </div>
              }
            >
              <Agenda {...agenda} />
            </Suspense>
          ) : (
            <Home agenda={agenda} destaque={vigente(campanha)} />
          ))}
      </main>
      <Footer />
      {acesso && (
        <Suspense fallback={null}>
          <AuthPromptModal onFechar={fechar} linkConta={linkConta} />
        </Suspense>
      )}
    </div>
  );
}
export default App;
