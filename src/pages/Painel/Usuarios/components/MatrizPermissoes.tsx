import { Icon } from '../../../../components/Icon/Icon';
import {
  encontrarConflitos,
  MODULOS,
  ORDEM_ACOES,
  ORDEM_MODULOS,
  PERMISSOES_PADRAO,
  ROTULOS_ACAO,
} from '../../../../constants/permissoes';
import type {
  AcaoPermissao,
  ModuloSistema,
  PerfilUsuario,
  PermissoesUsuario,
} from '../../../../types';
import styles from './MatrizPermissoes.module.css';

export interface MatrizPermissoesProps {
  perfil: PerfilUsuario;
  permissoes: PermissoesUsuario;
  onChange: (permissoes: PermissoesUsuario) => void;
  somenteLeitura?: boolean;
  idDescricao?: string;
}

/**
 * Matriz de permissões por módulo (RF-063).
 * - "Ver" é pré-requisito: marcar outra ação marca "Ver"; desmarcar "Ver"
 *   limpa o módulo.
 * - Células além do padrão do perfil ganham marcador (menor privilégio).
 * - Linhas em que a mesma pessoa elabora, revisa e/ou aprova são sinalizadas
 *   como conflito (RNF-SEG-04) — o salvamento é bloqueado.
 */
export function MatrizPermissoes({
  perfil,
  permissoes,
  onChange,
  somenteLeitura = false,
  idDescricao,
}: MatrizPermissoesProps) {
  const padrao = PERMISSOES_PADRAO[perfil];
  const modulosEmConflito = new Set(
    encontrarConflitos(permissoes).map((c) => c.modulo),
  );

  const alternar = (
    modulo: ModuloSistema,
    acao: AcaoPermissao,
    marcado: boolean,
  ) => {
    const atuais = permissoes[modulo] ?? [];
    let novas: AcaoPermissao[];
    if (acao === 'visualizar') {
      novas = marcado ? ['visualizar'] : [];
    } else if (marcado) {
      novas = [...new Set<AcaoPermissao>(['visualizar', ...atuais, acao])];
    } else {
      novas = atuais.filter((a) => a !== acao);
    }
    const proximas = { ...permissoes };
    if (novas.length > 0) proximas[modulo] = novas;
    else delete proximas[modulo];
    onChange(proximas);
  };

  return (
    <div
      className={styles.scroller}
      role="region"
      aria-label="Tabela de permissões por módulo"
      tabIndex={0}
    >
      <table className={styles.table} aria-describedby={idDescricao}>
        <caption className="sr-only">
          Permissões por módulo. Cada linha é um módulo do painel e cada coluna
          uma ação.
        </caption>
        <thead>
          <tr>
            <th scope="col" className={styles.moduleHeader}>
              Módulo
            </th>
            {ORDEM_ACOES.map((acao) => (
              <th scope="col" key={acao} className={styles.actionHeader}>
                {ROTULOS_ACAO[acao]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ORDEM_MODULOS.map((modulo) => {
            const definicao = MODULOS[modulo];
            const atuais = permissoes[modulo] ?? [];
            const conflito = modulosEmConflito.has(modulo);

            return (
              <tr
                key={modulo}
                className={conflito ? styles.rowConflict : undefined}
              >
                <th scope="row" className={styles.moduleCell}>
                  <span className={styles.moduleName}>{definicao.rotulo}</span>
                  <span className={styles.moduleDescription}>
                    {definicao.descricao}
                  </span>
                  {conflito && (
                    <span className={styles.conflictTag}>
                      <Icon nome="alerta" tamanho="sm" />
                      Conflito de funções
                    </span>
                  )}
                </th>
                {ORDEM_ACOES.map((acao) => {
                  if (!definicao.acoes.includes(acao)) {
                    return (
                      <td key={acao} className={styles.cellNa}>
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">Não se aplica</span>
                      </td>
                    );
                  }
                  const marcado = atuais.includes(acao);
                  const extra =
                    marcado && !(padrao[modulo] ?? []).includes(acao);
                  const id = `perm-${modulo}-${acao}`;

                  return (
                    <td
                      key={acao}
                      className={`${styles.cell} ${extra ? styles.cellExtra : ''}`.trim()}
                    >
                      <label htmlFor={id} className={styles.checkLabel}>
                        <input
                          id={id}
                          type="checkbox"
                          checked={marcado}
                          disabled={somenteLeitura}
                          onChange={(evento) =>
                            alternar(modulo, acao, evento.target.checked)
                          }
                        />
                        <span className="sr-only">
                          {definicao.rotulo}: {ROTULOS_ACAO[acao]}
                          {extra ? ' (além do padrão do perfil)' : ''}
                        </span>
                      </label>
                      {extra && (
                        <span
                          className={styles.extraMark}
                          aria-hidden="true"
                          title="Além do padrão do perfil"
                        >
                          +
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
