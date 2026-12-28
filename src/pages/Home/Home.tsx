import { Fragment, useEffect, type ReactNode } from 'react';
import styles from './Home.module.css';
import { CampaignHero } from '../../components/CampaignHero/CampaignHero';
import { SchedulingSteps } from '../../components/SchedulingSteps/SchedulingSteps';
import { UnitsSection } from '../../components/UnitsSection/UnitsSection';
import type { AgendaProps } from '../Agenda/Agenda';
import { INSTITUCIONAL_PADRAO } from '../../constants/institucional';
import type { SecaoInicio } from '../../types/institucional';
import type {
  Destaque,
  CampanhaPublicada,
} from '../../components/CampaignHero/campanha';

interface HomeProps {
  agenda: AgendaProps;
  destaque?: Destaque | CampanhaPublicada | undefined;
  /** Ordem dos blocos definida no painel (regra de priorização — RF-075). */
  ordem?: SecaoInicio[];
}

export function Home({
  agenda,
  destaque,
  ordem = INSTITUCIONAL_PADRAO.ordemInicio,
}: HomeProps) {
  useEffect(() => {
    document.title = 'Início • Agenda Saúde Digital Tacaratu';
  }, []);

  const secoes: Record<SecaoInicio, ReactNode> = {
    campanha: <CampaignHero destaque={destaque} />,
    unidades: (
      <UnitsSection
        unidades={agenda.catalogo.unidades}
        leitura={agenda.leitura}
      />
    ),
    agendamento: <SchedulingSteps />,
  };
  return (
    <div className={styles.home}>
      {ordem.map((secao) => (
        <Fragment key={secao}>{secoes[secao]}</Fragment>
      ))}
    </div>
  );
}
