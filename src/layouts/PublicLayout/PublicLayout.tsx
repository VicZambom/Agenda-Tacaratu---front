import { useCallback, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AuthPromptModal } from '../../components/AuthPromptModal/AuthPromptModal';
import { Footer } from '../../components/Footer/Footer';
import { Header } from '../../components/Header/Header';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useFocoAoNavegar } from '../../hooks/useFocoAoNavegar';
import styles from './PublicLayout.module.css';

/**
 * Estrutura das páginas públicas internas (Agenda, Detalhe do serviço...).
 * Reaproveita o cabeçalho, o rodapé e o modal de acesso da landing page.
 */
export function PublicLayout() {
  const controlesAcessibilidade = useAccessibility();
  const [modalAberto, setModalAberto] = useState(false);
  const fecharModal = useCallback(() => setModalAberto(false), []);
  useFocoAoNavegar();

  return (
    <div className={styles.page}>
      <Header
        controlesAcessibilidade={controlesAcessibilidade}
        onAbrirAcesso={() => setModalAberto(true)}
      />

      <main id="conteudo-principal" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>

      <Footer />

      {modalAberto && (
        <AuthPromptModal
          unidadeSelecionada={null}
          metodoInicial={null}
          onFechar={fecharModal}
        />
      )}
    </div>
  );
}
