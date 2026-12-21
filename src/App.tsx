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
            <Agenda {...agenda} />
          ) : (
            <Home agenda={agenda} destaque={vigente(campanha)} />
          ))}
      </main>
      <Footer />
      {acesso && <AuthPromptModal onFechar={fechar} linkConta={linkConta} />}
    </div>
  );
}
export default App;
