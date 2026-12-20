import { Link } from 'react-router-dom';
import { Badge } from '../../components/Badge/Badge';
import { Icon } from '../../components/Icon/Icon';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import {
  MODULOS,
  ORDEM_ACOES,
  PERFIS,
  ROTULOS_ACAO,
  temPermissao,
} from '../../constants/permissoes';
import { useAuth } from '../../hooks/useAuth';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import { MENU_PAINEL } from '../../layouts/AdminLayout/menuPainel';
import styles from './Painel.module.css';

/** Início do painel: atalhos dos módulos liberados e resumo do perfil. */
export function InicioPainelPage() {
  useTituloPagina('Início do painel');
  const { usuario } = useAuth();
  if (!usuario) return null;

  const perfil = PERFIS[usuario.perfil];
  const primeiroNome = usuario.nome.split(' ')[0];
  const atalhos = MENU_PAINEL.filter(
    (item) => item.modulo && temPermissao(usuario.permissoes, item.modulo),
  );

  return (
    <div className={styles.page}>
      <PageHeader
        sobretitulo="Painel da equipe"
        titulo={`Olá, ${primeiroNome}`}
        descricao="Escolha por onde começar. Você vê apenas as áreas liberadas para o seu perfil."
      />

      <section aria-labelledby="titulo-atalhos" className={styles.section}>
        <h2 id="titulo-atalhos" className={styles.sectionTitle}>
          Suas áreas
        </h2>
        <ul className={styles.shortcutGrid}>
          {atalhos.map((item) => {
            const acoes = usuario.permissoes[item.modulo!] ?? [];
            return (
              <li key={item.para}>
                <Link to={item.para} className={styles.shortcut}>
                  <span className={styles.shortcutIcon}>
                    <Icon nome={item.icone} tamanho="lg" />
                  </span>
                  <span className={styles.shortcutText}>
                    <span className={styles.shortcutTitle}>{item.rotulo}</span>
                    <span className={styles.shortcutDescription}>
                      {MODULOS[item.modulo!].descricao}
                    </span>
                    <span className={styles.shortcutMeta}>
                      Você pode:{' '}
                      {ORDEM_ACOES.filter((a) => acoes.includes(a))
                        .map((a) => ROTULOS_ACAO[a].toLowerCase())
                        .join(', ')}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="titulo-perfil" className={styles.card}>
        <h2 id="titulo-perfil" className={styles.sectionTitle}>
          Seu perfil
        </h2>
        <p className={styles.profileLine}>
          <Badge tom="marca" icone="pessoa">
            {perfil.rotulo}
          </Badge>
          {perfil.exigeDoisFatores && (
            <Badge tom="sucesso" icone="escudo">
              Verificação em duas etapas ativa
            </Badge>
          )}
        </p>
        <p className={styles.muted}>{perfil.descricao}</p>
        <p className={styles.muted}>
          Precisa de outra permissão? Peça à administração da plataforma. As
          permissões seguem o princípio do menor privilégio.
        </p>
      </section>
    </div>
  );
}
