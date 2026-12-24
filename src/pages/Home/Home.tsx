import { useEffect } from 'react';
import styles from './Home.module.css';
import { CampaignHero } from '../../components/CampaignHero/CampaignHero';
import { SchedulingSteps } from '../../components/SchedulingSteps/SchedulingSteps';
import { UnitsSection } from '../../components/UnitsSection/UnitsSection';
import type { AgendaProps } from '../Agenda/Agenda';
import type {
  Destaque,
  CampanhaPublicada,
} from '../../components/CampaignHero/campanha';

interface HomeProps {
  agenda: AgendaProps;
  destaque?: Destaque | CampanhaPublicada | undefined;
}

export function Home({ agenda, destaque }: HomeProps) {
  useEffect(() => {
    document.title = 'Início • Agenda Saúde Digital Tacaratu';
  }, []);

  return (
    <div className={styles.home}>
      <CampaignHero destaque={destaque} />
      <UnitsSection
        unidades={agenda.catalogo.unidades}
        leitura={agenda.leitura}
      />
      <SchedulingSteps />
    </div>
  );
}
