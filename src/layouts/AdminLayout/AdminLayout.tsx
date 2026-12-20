import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AccessibilityMenu } from '../../components/AccessibilityMenu/AccessibilityMenu';
import { BrandLogo } from '../../components/BrandLogo/BrandLogo';
import { Button } from '../../components/Button/Button';
import { Icon } from '../../components/Icon/Icon';
import { Modal } from '../../components/Modal/Modal';
import { PERFIS, temPermissao } from '../../constants/permissoes';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useAuth } from '../../hooks/useAuth';
import { useFocoAoNavegar } from '../../hooks/useFocoAoNavegar';
import { useMonitorSessao } from '../../hooks/useMonitorSessao';
import { formatarContagem } from '../../utils/datas';
import { iniciais } from '../../utils/texto';
import styles from './AdminLayout.module.css';
import { MENU_PAINEL } from './menuPainel';

/**
 * Estrutura do painel administrativo: barra superior, menu lateral filtrado
 * pelas permissões do perfil (RF-063) e monitor de sessão (RNF-SEG-03).
 */
export function AdminLayout() {
  const controlesAcessibilidade = useAccessibility();
  const { usuario, sair } = useAuth();
  const { avisoAberto, segundosRestantes, continuar } = useMonitorSessao();
  const [menuAberto, setMenuAberto] = useState(false);
  useFocoAoNavegar();

  if (!usuario) return null;

  const itensVisiveis = MENU_PAINEL.filter(
    (item) => !item.modulo || temPermissao(usuario.permissoes, item.modulo),
  );

  return (
    <div className={styles.page}>
      <a href="#conteudo-principal" className={styles.skipLink}>
        Pular para o conteúdo principal
      </a>

      <header className={styles.topBar}>
        <div className={styles.topLeft}>
          <button
            type="button"
            className={styles.menuToggle}
            aria-expanded={menuAberto}
            aria-controls="menu-painel"
            onClick={() => setMenuAberto((v) => !v)}
          >
            <Icon nome={menuAberto ? 'fechar' : 'menu'} />
            <span>Menu</span>
          </button>
          <Link
            to="/painel"
            className={styles.brand}
            aria-label="Painel da equipe — início"
          >
            <BrandLogo variant="compact" surface="auto" alt="" />
            <span className={styles.brandLabel}>Painel da equipe</span>
          </Link>
        </div>

        <div className={styles.topRight}>
          <AccessibilityMenu controles={controlesAcessibilidade} />
          <div className={styles.userChip}>
            <span className={styles.avatar} aria-hidden="true">
              {iniciais(usuario.nome)}
            </span>
            <span className={styles.userText}>
              <span className={styles.userName}>{usuario.nome}</span>
              <span className={styles.userRole}>
                {PERFIS[usuario.perfil].rotulo}
              </span>
            </span>
          </div>
          <Button
            variant="outline"
            tamanho="sm"
            icone={<Icon nome="sair" tamanho="sm" />}
            onClick={() => void sair('saiu')}
          >
            Sair
          </Button>
        </div>
      </header>

      <div className={styles.body}>
        <nav
          id="menu-painel"
          aria-label="Menu do painel"
          className={`${styles.sidebar} ${menuAberto ? styles.sidebarOpen : ''}`.trim()}
        >
          <ul className={styles.navList}>
            {itensVisiveis.map((item) => (
              <li key={item.para}>
                <NavLink
                  to={item.para}
                  end={item.exato}
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
                  }
                  onClick={() => setMenuAberto(false)}
                >
                  <Icon nome={item.icone} />
                  <span>{item.rotulo}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          <div className={styles.navFooter}>
            <p className={styles.navFooterTitle}>Minha conta</p>
            <NavLink
              to="/painel/alterar-senha"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`.trim()
              }
              onClick={() => setMenuAberto(false)}
            >
              <Icon nome="chave" />
              <span>Alterar senha</span>
            </NavLink>
            <Link to="/" className={styles.navLink}>
              <Icon nome="externo" />
              <span>Ver o site público</span>
            </Link>
          </div>
        </nav>

        <main id="conteudo-principal" tabIndex={-1} className={styles.main}>
          <Outlet />
        </main>
      </div>

      {/* RNF-SEG-03: aviso antes de expirar por inatividade */}
      <Modal
        aberto={avisoAberto}
        titulo="Você ainda está aí?"
        papel="alertdialog"
        semBotaoFechar
        onFechar={continuar}
        acoes={
          <>
            <Button variant="outline" onClick={() => void sair('saiu')}>
              Sair agora
            </Button>
            <Button onClick={continuar}>Continuar conectado</Button>
          </>
        }
      >
        <p>
          Por segurança, sua sessão vai terminar em{' '}
          <strong>
            <span aria-hidden="true">
              {formatarContagem(segundosRestantes)}
            </span>
            <span className="sr-only">
              {segundosRestantes > 60
                ? 'cerca de 2 minutos'
                : 'menos de 1 minuto'}
            </span>
          </strong>{' '}
          porque o painel está sem uso.
        </p>
        <p>Dados que ainda não foram salvos podem ser perdidos.</p>
      </Modal>
    </div>
  );
}
