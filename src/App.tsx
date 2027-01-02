import { lazy, Suspense, useCallback, useState, type ReactNode } from 'react';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { useAccessibility } from './hooks/useAccessibility';
import type { AcompanhamentoProps } from './pages/Acompanhamento/Acompanhamento';
import type { AgendaProps } from './pages/Agenda/Agenda';
import {
  vigente,
  type CampanhaPublicada,
} from './components/CampaignHero/campanha';
import { Home } from './pages/Home/Home';
import type { LeituraDiretorio } from './types/diretorio';
import type { ConfiguracaoInstitucional } from './types/institucional';

import styles from './App.module.css';

// Carregamento sob demanda das telas secundárias e do modal para manter o início leve.
const Agenda = lazy(() =>
  import('./pages/Agenda/Agenda').then((modulo) => ({
    default: modulo.Agenda,
  })),
);

const Diretorio = lazy(() =>
  import('./pages/Diretorio/Diretorio').then((modulo) => ({
    default: modulo.Diretorio,
  })),
);

const Acompanhamento = lazy(() =>
  import('./pages/Acompanhamento/Acompanhamento').then((modulo) => ({
    default: modulo.Acompanhamento,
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
  /** Dados institucionais (RF-075 / RF-084); sem eles, usa os de implantação. */
  institucional?: ConfiguracaoInstitucional;
  /** Diretório público de unidades (T-08). */
  diretorio?: LeituraDiretorio;
  /** Acompanhamento do pedido de agendamento (T-25). */
  acompanhamento?: AcompanhamentoProps;
}
export function App({
  agenda = publica,
  campanha,
  children,
  linkConta,
  institucional,
  diretorio = { estado: 'indisponivel' },
  acompanhamento,
}: AppProps) {
  const controles = useAccessibility();
  const [acesso, setAcesso] = useState(false);
  const fechar = useCallback(() => setAcesso(false), []);
  const interna = /^\/agenda(?:\/[^/]+)?\/?$/.test(location.pathname);
  const paginaDiretorio = /^\/unidades\/?$/.test(location.pathname);
  const paginaAcompanhamento = /^\/acompanhar\/?$/.test(location.pathname);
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
          ) : paginaDiretorio ? (
            <Suspense
              fallback={
                <div
                  className={styles.loading}
                  role="status"
                  aria-live="polite"
                >
                  Carregando o diretório de unidades…
                </div>
              }
            >
              <Diretorio leitura={diretorio} institucional={institucional} />
            </Suspense>
          ) : paginaAcompanhamento ? (
            <Suspense
              fallback={
                <div
                  className={styles.loading}
                  role="status"
                  aria-live="polite"
                >
                  Carregando o acompanhamento do pedido…
                </div>
              }
            >
              <Acompanhamento {...acompanhamento} />
            </Suspense>
          ) : (
            <Home
              agenda={agenda}
              destaque={vigente(campanha)}
              ordem={institucional?.ordemInicio}
            />
          ))}
      </main>
      <Footer institucional={institucional} />
      {acesso && (
        <Suspense fallback={null}>
          <AuthPromptModal onFechar={fechar} linkConta={linkConta} />
        </Suspense>
      )}
    </div>
  );
}
export default App;
