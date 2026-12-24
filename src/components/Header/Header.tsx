import { useState, useEffect, useRef } from 'react';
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
 * Cabeçalho institucional da landing page.
 * Inclui o link "Pular para o conteúdo principal", a logo oficial com troca
 * automática para o tema escuro, links âncora, painel de acessibilidade e acesso.
 */
export function Header({
  controlesAcessibilidade,
  onAbrirAcesso,
}: HeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false);

  const toggle = useRef<HTMLButtonElement>(null);
  const fecharMenu = () => setMenuAberto(false);
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const mudar = () => setOnline(navigator.onLine);
    window.addEventListener('online', mudar);
    window.addEventListener('offline', mudar);
    return () => {
      window.removeEventListener('online', mudar);
      window.removeEventListener('offline', mudar);
    };
  }, []);

  const handleAbrirAcesso = () => {
    setMenuAberto(false);
    if (toggle.current?.offsetWidth) toggle.current.focus();
    onAbrirAcesso();
  };

  return (
    <header
      className={styles.header}
      onKeyDown={(e) => {
        if (
          e.key === 'Escape' &&
          menuAberto &&
          !document.getElementById('painel-acessibilidade')
        ) {
          fecharMenu();
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          fecharMenu();
      }}
    >
      <a href="#conteudo-principal" className={styles.skipLink}>
        Pular para o conteúdo principal
      </a>

      <div className={styles.barra}>
        <div>
          <span>
            Tacaratu – PE • Secretaria Municipal de Saúde • COMPET Superior
          </span>
          <span role="status" aria-live="polite">
            {online ? 'Conectado' : 'Sem conexão'}
          </span>
        </div>
      </div>
      <div className={styles.container}>
        <div className={styles.topRow}>
          <a
            href="/"
            className={styles.brand}
            aria-label="Agenda Tacaratu — início"
            onClick={fecharMenu}
          >
            <BrandLogo variant="header" surface="auto" alt="" />
          </a>

          <button
            type="button"
            ref={toggle}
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
            <span>{menuAberto ? 'Fechar' : 'Menu'}</span>
          </button>
        </div>

        <nav
          id="menu-navegacao-principal"
          aria-label="Navegação principal"
          className={`${styles.nav} ${menuAberto ? styles.navOpen : ''}`.trim()}
        >
          <ul className={styles.navList}>
            {[
              ['/', 'Início'],
              ['/#campanha', 'Campanhas'],
              ['/agenda', 'Agenda'],
              ['/#agendamento', 'Conteúdos'],
              ['/#unidades', 'Serviços'],
              ['/#contato', 'Ajuda/Contato'],
            ].map(([href, texto]) => (
              <li key={href}>
                <a
                  href={href}
                  className={styles.navLink}
                  aria-current={
                    (location.pathname.startsWith('/agenda') &&
                      href === '/agenda') ||
                    (location.pathname === '/' && href === '/')
                      ? 'page'
                      : undefined
                  }
                  onClick={fecharMenu}
                >
                  {texto}
                </a>
              </li>
            ))}
          </ul>

          <div className={styles.navTools}>
            <AccessibilityMenu controles={controlesAcessibilidade} />

            <Button variant="outline" onClick={handleAbrirAcesso}>
              Minha conta
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
