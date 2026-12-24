import { BrandLogo } from '../BrandLogo/BrandLogo';
import styles from './Footer.module.css';

/**
 * Rodapé institucional da landing page.
 * Usa a logo oficial com troca automática para fundos escuros e mantém
 * espaçamento seguro para o botão flutuante do VLibras.
 */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topBlock}>
          <div className={styles.brandBlock}>
            <BrandLogo variant="footer" surface="auto" />
            <p className={styles.description}>
              Consulte a agenda pública de saúde de Tacaratu – PE. A consulta
              não garante vaga.
            </p>
          </div>
          <nav aria-label="Links do rodapé">
            <ul className={styles.linkList}>
              <li>
                <a href="/agenda" className={styles.link}>
                  Agenda de serviços
                </a>
              </li>
              <li>
                <a href="/#unidades" className={styles.link}>
                  Unidades de saúde
                </a>
              </li>
              <li>
                <a href="/#agendamento" className={styles.link}>
                  Como solicitar atendimento
                </a>
              </li>
              <li>
                <span className={styles.link}>Serviços mais procurados</span>
              </li>

              <li>
                <span className={styles.link}>Canais de atendimento</span>
              </li>
              <li>
                <a href="/painel/entrar" className={styles.link}>
                  Acesso da equipe
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div id="contato" tabIndex={-1}>
          <h2 className={styles.contactTitle}>Ajuda e contato</h2>
          <ul className={styles.linkList}>
            <li>
              <a
                className={styles.link}
                href="https://www.tacaratu.pe.gov.br/contato"
              >
                Canais da Prefeitura
              </a>
            </li>
            <li>
              <a
                className={styles.link}
                href="https://www.tacaratu.pe.gov.br/transparencia/cidadao/ouvidoria"
              >
                Ouvidoria
              </a>
            </li>
          </ul>
        </div>
        <p className={styles.notice}>
          Esta informação possui caráter educativo e de orientação do serviço
          municipal, não substituindo o atendimento ou parecer médico
          individualizado.
        </p>
      </div>
    </footer>
  );
}
