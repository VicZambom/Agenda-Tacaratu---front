import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { ControlesAcessibilidade } from '../../types';
import { AccessibilityMenu } from '../AccessibilityMenu/AccessibilityMenu';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Button } from '../Button/Button';
import styles from './Header.module.css';

export interface HeaderProps {
  controlesAcessibilidade: ControlesAcessibilidade;
  onAbrirAcesso: () => void;
}

/**
 * Cabeçalho institucional da área pública (landing page e agenda).
 * Inclui o link "Pular para o conteúdo principal", a logo oficial com troca
 * automática para o tema escuro, links âncora (prefixados com "/" para funcionar fora da Home), link da agenda, painel de acessibilidade e acesso.
 */
export function Header({
  controlesAcessibilidade,
  onAbrirAcesso,
}: HeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false);

  const fecharMenu = () => setMenuAberto(false);

  const handleAbrirAcesso = () => {
    setMenuAberto(false);
    onAbrirAcesso();
  };

  return (
    <header className={styles.header}>
      <a href="#conteudo-principal" className={styles.skipLink}>
        Pular para o conteúdo principal
      </a>

      <div className={styles.container}>
        <div className={styles.topRow}>
          <a
            href="/#campanha"
            className={styles.brand}
            aria-label="Agenda Tacaratu — início"
            onClick={fecharMenu}
          >
            <BrandLogo variant="header" surface="auto" alt="" />
          </a>

          <button
            type="button"
            className={styles.menuToggle}
            aria-expanded={menuAberto}
            aria-controls="menu-navegacao-principal"
            aria-label={
              menuAberto
                ? 'Fechar menu de navegação'
                : 'Abrir menu de navegação'
            }
            onClick={() => setMenuAberto((anterior) => !anterior)}
          >
            <svg
              className={styles.menuIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuAberto ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
            <span>Menu</span>
          </button>
        </div>

        <nav
          id="menu-navegacao-principal"
          aria-label="Navegação principal"
          className={`${styles.nav} ${menuAberto ? styles.navOpen : ''}`.trim()}
        >
          <ul className={styles.navList}>
            <li>
              <a
                href="/#campanha"
                className={styles.navLink}
                onClick={fecharMenu}
              >
                Campanha
              </a>
            </li>
            <li>
              <a
                href="/#unidades"
                className={styles.navLink}
                onClick={fecharMenu}
              >
                Postos de saúde
              </a>
            </li>
            <li>
              <Link
                to="/agenda"
                className={styles.navLink}
                onClick={fecharMenu}
              >
                Agenda de serviços
              </Link>
            </li>
            <li>
              <a
                href="/#agendamento"
                className={styles.navLink}
                onClick={fecharMenu}
              >
                Como marcar
              </a>
            </li>
          </ul>

          <div className={styles.navTools}>
            <AccessibilityMenu controles={controlesAcessibilidade} />

            <Button variant="outline" onClick={handleAbrirAcesso}>
              Entrar ou criar conta
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
