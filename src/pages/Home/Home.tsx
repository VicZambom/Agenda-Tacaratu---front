import { useCallback, useState } from 'react';
import { AuthPromptModal } from '../../components/AuthPromptModal/AuthPromptModal';
import { CampaignHero } from '../../components/CampaignHero/CampaignHero';
import { Footer } from '../../components/Footer/Footer';
import { Header } from '../../components/Header/Header';
import { SchedulingSteps } from '../../components/SchedulingSteps/SchedulingSteps';
import { UnitsSection } from '../../components/UnitsSection/UnitsSection';
import { useAccessibility } from '../../hooks/useAccessibility';
import { campanhaAtual, unidadesSaudeMock } from '../../services/mockData';
import type { MetodoAcesso, UnidadeSaude } from '../../types';
import styles from './Home.module.css';

/**
 * Landing page inicial voltada ao cidadão de Tacaratu.
 * Compõe a tela em seções independentes, conecta os controles reais de
 * acessibilidade visual e gerencia o modal de acesso/cadastro.
 */
export function Home() {
  const controlesAcessibilidade = useAccessibility();
  const [modalAberto, setModalAberto] = useState(false);
  const [unidadeSelecionada, setUnidadeSelecionada] =
    useState<UnidadeSaude | null>(null);
  const [metodoInicial, setMetodoInicial] = useState<MetodoAcesso | null>(null);

  const abrirModalAcesso = (metodo?: MetodoAcesso) => {
    setUnidadeSelecionada(null);
    setMetodoInicial(metodo ?? null);
    setModalAberto(true);
  };

  const abrirModalParaUnidade = (unidade: UnidadeSaude) => {
    setUnidadeSelecionada(unidade);
    setMetodoInicial(null);
    setModalAberto(true);
  };

  const fecharModal = useCallback(() => {
    setModalAberto(false);
  }, []);

  return (
    <div className={styles.page}>
      <Header
        controlesAcessibilidade={controlesAcessibilidade}
        onAbrirAcesso={() => abrirModalAcesso()}
      />

      <main id="conteudo-principal" tabIndex={-1} className={styles.main}>
        <CampaignHero
          campanha={campanhaAtual}
          onAgendar={() => abrirModalAcesso()}
        />

        <UnitsSection
          unidades={unidadesSaudeMock}
          onSelecionarUnidade={abrirModalParaUnidade}
        />

        <SchedulingSteps onAbrirAcesso={abrirModalAcesso} />
      </main>

      <Footer />

      {modalAberto && (
        <AuthPromptModal
          unidadeSelecionada={unidadeSelecionada}
          metodoInicial={metodoInicial}
          onFechar={fecharModal}
        />
      )}
    </div>
  );
}
