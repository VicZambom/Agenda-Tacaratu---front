import type { CampanhaMensal } from '../../types';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Button } from '../Button/Button';
import styles from './CampaignHero.module.css';

export interface CampaignHeroProps {
  campanha: CampanhaMensal;
  onAgendar: () => void;
}

/**
 * Seção principal da landing page dedicada à Campanha do Mês
 * (Hipertensão e Diabetes), sem imagens e orientada pela identidade visual
 * de Tacaratu (tipografia limpa, respiro amplo e bloco escuro de campanha).
 *
 * Observação editorial: os textos dos atendimentos vêm de src/services/mockData.ts
 * e devem ser revisados pela equipe de saúde antes da publicação oficial.
 */
export function CampaignHero({ campanha, onAgendar }: CampaignHeroProps) {
  return (
    <section
      id="campanha"
      className={styles.section}
      aria-labelledby="titulo-campanha"
    >
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.contentCard}>
            <p className={styles.overline}>{campanha.overline}</p>
            <h1 id="titulo-campanha" className={styles.title}>
              {campanha.titulo}
            </h1>
            <p className={styles.subtitle}>{campanha.subtitulo}</p>

            <div className={styles.actions}>
              <Button variant="primary" onClick={onAgendar}>
                Marcar consulta
              </Button>

              <a href="#unidades" className={styles.secondaryCta}>
                Ver posto mais perto
              </a>
            </div>
          </div>

          <aside
            className={styles.campaignPanel}
            aria-labelledby="titulo-servicos-campanha"
          >
            <div className={styles.panelBody}>
              <div className={styles.panelTop}>
                <BrandLogo variant="compact" surface="dark" alt="" />
                <span className={styles.panelTag}>Pressão alta e diabetes</span>
              </div>
              <h2 id="titulo-servicos-campanha" className={styles.panelTitle}>
                {campanha.tituloServicos}
              </h2>

              <ul className={styles.serviceList}>
                {campanha.servicos.map((servico) => (
                  <li key={servico} className={styles.serviceItem}>
                    <svg
                      className={styles.checkIcon}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>{servico}</span>
                  </li>
                ))}
              </ul>

              <p className={styles.panelNote}>{campanha.observacaoCuidado}</p>
            </div>

            {/* Faixa geométrica fina em Terracota inspirada na seção 07 da identidade de marca */}
            <div className={styles.panelBottomBar} aria-hidden="true" />
          </aside>
        </div>
      </div>
    </section>
  );
}
