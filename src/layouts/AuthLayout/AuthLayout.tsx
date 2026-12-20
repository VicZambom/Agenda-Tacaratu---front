import { Link, Outlet } from 'react-router-dom';
import { AccessibilityMenu } from '../../components/AccessibilityMenu/AccessibilityMenu';
import { BrandLogo } from '../../components/BrandLogo/BrandLogo';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useFocoAoNavegar } from '../../hooks/useFocoAoNavegar';
import styles from './AuthLayout.module.css';

/**
 * Estrutura das telas de acesso da equipe (T-13): entrar, recuperar e
 * redefinir senha. Cartão central simples, com a marca e o menu de
 * acessibilidade sempre disponíveis.
 */
export function AuthLayout() {
  const controlesAcessibilidade = useAccessibility();
  useFocoAoNavegar();

  return (
    <div className={styles.page}>
      <a href="#conteudo-principal" className={styles.skipLink}>
        Pular para o conteúdo principal
      </a>

      <header className={styles.header}>
        <Link
          to="/"
          className={styles.brand}
          aria-label="Agenda Tacaratu — voltar ao site"
        >
          <BrandLogo variant="header" surface="auto" alt="" />
        </Link>
        <AccessibilityMenu controles={controlesAcessibilidade} />
      </header>

      <div className={styles.body}>
        <aside className={styles.brandPanel} aria-hidden="true">
          <p className={styles.brandOverline}>Painel da equipe</p>
          <p className={styles.brandTitle}>
            Cuidado que reconhece o território.
          </p>
          <p className={styles.brandText}>
            Área para agentes comunitários, profissionais e gestão da Secretaria
            Municipal de Saúde de Tacaratu atualizarem a agenda, campanhas e
            conteúdos.
          </p>
        </aside>

        <main id="conteudo-principal" tabIndex={-1} className={styles.main}>
          <div className={styles.card}>
            <Outlet />
          </div>
          <p className={styles.backLink}>
            <Link to="/">Voltar para o site da Agenda Saúde</Link>
          </p>
        </main>
      </div>
    </div>
  );
}
