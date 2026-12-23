import { useCallback, useState, type ReactNode } from 'react';
import { Header } from './components/Header/Header';
import { Footer } from './components/Footer/Footer';
import { AuthPromptModal } from './components/AuthPromptModal/AuthPromptModal';
import { useAccessibility } from './hooks/useAccessibility';
import { Agenda, type AgendaProps } from './pages/Agenda/Agenda';
import {
  vigente,
  type CampanhaPublicada,
} from './components/CampaignHero/campanha';
import { Home } from './pages/Home/Home';
import { Diretorio } from './pages/Diretorio/Diretorio';
import type { LeituraDiretorio } from './types/diretorio';
import type { ConfiguracaoInstitucional } from './types/institucional';

import styles from './App.module.css';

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
}
export function App({
  agenda = publica,
  campanha,
  children,
  linkConta,
  institucional,
  diretorio = { estado: 'indisponivel' },
}: AppProps) {
  const controles = useAccessibility();
  const [acesso, setAcesso] = useState(false);
  const fechar = useCallback(() => setAcesso(false), []);
  const interna = /^\/agenda(?:\/[^/]+)?\/?$/.test(location.pathname);
  const paginaDiretorio = /^\/unidades\/?$/.test(location.pathname);
  return (
    <div className={styles.page}>
      <Header
        controlesAcessibilidade={controles}
        onAbrirAcesso={() => setAcesso(true)}
      />
      <main id="conteudo-principal" tabIndex={-1} className={styles.main}>
        {children ??
          (interna ? (
            <Agenda {...agenda} />
          ) : paginaDiretorio ? (
            <Diretorio leitura={diretorio} institucional={institucional} />
          ) : (
            <Home
              agenda={agenda}
              destaque={vigente(campanha)}
              ordem={institucional?.ordemInicio}
            />
          ))}
      </main>
      <Footer institucional={institucional} />
      {acesso && <AuthPromptModal onFechar={fechar} linkConta={linkConta} />}
    </div>
  );
}
export default App;
