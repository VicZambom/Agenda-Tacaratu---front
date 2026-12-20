import { Link } from 'react-router-dom';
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
              Site para consultar os postos de saúde (UBS) e marcar consultas na
              rede pública de Tacaratu — PE.
            </p>
          </div>

          <nav aria-label="Links do rodapé">
            <ul className={styles.linkList}>
              <li>
                <a href="/#campanha" className={styles.link}>
                  Campanha do mês
                </a>
              </li>
              <li>
                <a href="/#unidades" className={styles.link}>
                  Postos de saúde
                </a>
              </li>
              <li>
                <Link to="/agenda" className={styles.link}>
                  Agenda de serviços
                </Link>
              </li>
              <li>
                <a href="/#agendamento" className={styles.link}>
                  Como marcar
                </a>
              </li>
              <li>
                <Link to="/painel/entrar" className={styles.link}>
                  Acesso da equipe
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <p className={styles.devNotice}>
          Prévia em construção: os nomes, endereços e horários mostrados nesta
          página são exemplos de teste.
        </p>
      </div>
    </footer>
  );
}
