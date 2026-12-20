import { Alert } from '../../../components/Alert/Alert';
import { Badge } from '../../../components/Badge/Badge';
import { Breadcrumb } from '../../../components/Breadcrumb/Breadcrumb';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import {
  MODULOS,
  ORDEM_ACOES,
  ORDEM_MODULOS,
  ORDEM_PERFIS,
  PERFIS,
  PERMISSOES_PADRAO,
  ROTULOS_ACAO,
} from '../../../constants/permissoes';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import styles from './Perfis.module.css';

/**
 * Referência dos perfis (RF-003) e das permissões padrão de cada um (RF-063).
 * Ajuda a administração a escolher o menor perfil necessário.
 */
export function PerfisPage() {
  useTituloPagina('Perfis e permissões');

  return (
    <div className={styles.page}>
      <Breadcrumb
        itens={[
          { rotulo: 'Painel', para: '/painel' },
          { rotulo: 'Usuários e perfis', para: '/painel/usuarios' },
          { rotulo: 'Perfis e permissões' },
        ]}
      />
      <PageHeader
        sobretitulo="Administração"
        titulo="Perfis e permissões"
        descricao="Cada perfil começa com o mínimo necessário para o trabalho. Ajustes por pessoa são feitos no cadastro do usuário."
      />

      <ul className={styles.profileGrid}>
        {ORDEM_PERFIS.map((perfil) => {
          const def = PERFIS[perfil];
          return (
            <li key={perfil} className={styles.profileCard}>
              <h2 className={styles.profileTitle}>{def.rotulo}</h2>
              <p className={styles.profileWho}>{def.quemUsa}</p>
              <p className={styles.profileText}>{def.descricao}</p>
              {def.exigeDoisFatores && (
                <Badge tom="info" icone="escudo" estilo="tracejado">
                  Verificação em duas etapas obrigatória
                </Badge>
              )}
            </li>
          );
        })}
      </ul>

      <Alert tom="info" titulo="Regras de segurança aplicadas">
        <ul>
          <li>
            <strong>Separação de funções:</strong> quem cria um conteúdo não
            pode revisá-lo nem aprová-lo. O sistema bloqueia essa combinação no
            mesmo módulo.
          </li>
          <li>
            <strong>Menor privilégio:</strong> permissões além do padrão ficam
            marcadas no cadastro, para revisão periódica.
          </li>
          <li>
            <strong>Público geral</strong> não tem conta no painel: consulta o
            site sem cadastro.
          </li>
        </ul>
      </Alert>

      <section aria-labelledby="titulo-comparativo" className={styles.section}>
        <h2 id="titulo-comparativo" className={styles.sectionTitle}>
          Permissões padrão por perfil
        </h2>
        <div
          className={styles.scroller}
          role="region"
          aria-labelledby="titulo-comparativo"
          tabIndex={0}
        >
          <table className={styles.table}>
            <caption className="sr-only">
              Permissões padrão: módulos nas linhas e perfis nas colunas.
            </caption>
            <thead>
              <tr>
                <th scope="col">Módulo</th>
                {ORDEM_PERFIS.map((perfil) => (
                  <th scope="col" key={perfil}>
                    {PERFIS[perfil].rotulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ORDEM_MODULOS.map((modulo) => (
                <tr key={modulo}>
                  <th scope="row">{MODULOS[modulo].rotulo}</th>
                  {ORDEM_PERFIS.map((perfil) => {
                    const acoes = PERMISSOES_PADRAO[perfil][modulo] ?? [];
                    return (
                      <td key={perfil}>
                        {acoes.length === 0 ? (
                          <span className={styles.none}>Sem acesso</span>
                        ) : (
                          <ul className={styles.actionList}>
                            {ORDEM_ACOES.filter((a) => acoes.includes(a)).map(
                              (a) => (
                                <li key={a}>{ROTULOS_ACAO[a]}</li>
                              ),
                            )}
                          </ul>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
