import { ButtonLink } from '../Button/ButtonLink';
import { BrandLogo } from '../BrandLogo/BrandLogo';

import styles from './CampaignHero.module.css';

import type { Destaque, CampanhaPublicada } from './campanha';
const guia: Destaque = {
  etiqueta: 'Guia de atendimento',
  overline: 'Saúde pública • Tacaratu – PE',
  titulo: 'Encontre atendimento de saúde em Tacaratu',
  subtitulo:
    'Escolha uma data ou uma unidade e veja os serviços disponíveis. Você pode consultar a agenda sem criar conta.',
  tituloServicos: 'Antes de sair de casa',
  servicos: [
    'Confira o dia e o horário do atendimento',
    'Veja onde a equipe vai atender',
    'Saiba o que levar',
    'Confira se ainda há vagas',
  ],
  observacaoCuidado:
    'O portal orienta a solicitação. A confirmação da vaga depende do canal oficial do serviço.',
};
interface CampaignHeroProps {
  destaque?: Destaque | CampanhaPublicada | undefined;
}

export function CampaignHero({ destaque }: CampaignHeroProps) {
  const campanha = destaque ?? guia;
  return (
    <section
      id="campanha"
      tabIndex={-1}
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
              <ButtonLink href="/agenda">Consultar agenda</ButtonLink>

              <a href="#unidades" className={styles.secondaryCta}>
                Ver unidades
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
                <span className={styles.panelTag}>{campanha.etiqueta}</span>
              </div>
              <h2 id="titulo-servicos-campanha" className={styles.panelTitle}>
                {campanha.tituloServicos}
              </h2>

              <ul className={styles.serviceList}>
                {Array.from(new Set(campanha.servicos)).map((servico) => (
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
        {destaque && 'revisao' in destaque && (
          <p className={styles.revisao}>
            {destaque.responsavel} • Revisão técnica em{' '}
            {destaque.revisao.split('-').reverse().join('/')} • Válida até{' '}
            {destaque.validade.split('-').reverse().join('/')}
          </p>
        )}
      </div>
    </section>
  );
}
