import { useState } from 'react';
import { Button } from '../../../components/Button/Button';
import { SelectField } from '../../../components/Form/SelectField';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { ROTULOS_MODALIDADE } from '../../../constants/agenda';
import type { ModalidadeAtendimento, OpcoesFiltroAgenda } from '../../../types';
import type { useFiltrosAgenda } from '../useFiltrosAgenda';
import styles from './FiltrosAgendaPainel.module.css';

export interface FiltrosAgendaPainelProps {
  filtros: ReturnType<typeof useFiltrosAgenda>;
  opcoes: OpcoesFiltroAgenda | undefined;
}

const OPCOES_MODALIDADE = (
  Object.keys(ROTULOS_MODALIDADE) as ModalidadeAtendimento[]
).map((valor) => ({ valor, rotulo: ROTULOS_MODALIDADE[valor] }));

/**
 * Filtros da agenda por data, unidade, especialidade e modalidade (RF-012).
 * No celular os filtros ficam recolhidos atrás de um botão para a lista
 * aparecer logo; no computador ficam sempre visíveis.
 */
export function FiltrosAgendaPainel({
  filtros,
  opcoes,
}: FiltrosAgendaPainelProps) {
  const [abertoNoCelular, setAbertoNoCelular] = useState(false);
  const idPainel = 'painel-filtros-agenda';

  const nomeUnidade = opcoes?.unidades.find(
    (u) => u.id === filtros.unidadeId,
  )?.nome;

  const chips = [
    filtros.unidadeId && {
      chave: 'unidade' as const,
      rotulo: `Unidade: ${nomeUnidade ?? 'selecionada'}`,
    },
    filtros.especialidade && {
      chave: 'especialidade' as const,
      rotulo: `Especialidade: ${filtros.especialidade}`,
    },
    filtros.modalidade && {
      chave: 'modalidade' as const,
      rotulo: `Modalidade: ${ROTULOS_MODALIDADE[filtros.modalidade]}`,
    },
    filtros.somenteComVagas && {
      chave: 'vagas' as const,
      rotulo: 'Somente com vagas',
    },
  ].filter(
    (
      chip,
    ): chip is {
      chave: 'unidade' | 'especialidade' | 'modalidade' | 'vagas';
      rotulo: string;
    } => Boolean(chip),
  );

  return (
    <section
      className={styles.wrapper}
      aria-labelledby="titulo-filtros-agenda"
      data-print="ocultar"
    >
      <div className={styles.header}>
        <h2 id="titulo-filtros-agenda" className={styles.title}>
          <Icon nome="filtro" />
          Filtrar atendimentos
        </h2>
        <span className={styles.mobileToggle}>
          <Button
            variant="outline"
            tamanho="sm"
            ariaExpanded={abertoNoCelular}
            ariaControls={idPainel}
            onClick={() => setAbertoNoCelular((v) => !v)}
          >
            {abertoNoCelular ? 'Esconder filtros' : 'Mostrar filtros'}
            {filtros.totalFiltrosAtivos > 0 &&
              ` (${filtros.totalFiltrosAtivos})`}
          </Button>
        </span>
      </div>

      <div
        id={idPainel}
        className={`${styles.panel} ${abertoNoCelular ? styles.panelOpen : ''}`.trim()}
      >
        <TextField
          id="filtro-data"
          label="Data"
          type="date"
          value={filtros.data}
          onChange={(valor) => valor && filtros.atualizar({ data: valor })}
          dica="A agenda começa a partir deste dia."
        />

        <SelectField
          id="filtro-unidade"
          label="Unidade de saúde"
          value={filtros.unidadeId ?? ''}
          onChange={(valor) => filtros.atualizar({ unidade: valor })}
          opcaoVazia="Todas as unidades"
          opcoes={(opcoes?.unidades ?? []).map((u) => ({
            valor: u.id,
            rotulo: u.nome,
          }))}
          disabled={!opcoes}
        />

        <SelectField
          id="filtro-especialidade"
          label="Especialidade"
          value={filtros.especialidade ?? ''}
          onChange={(valor) => filtros.atualizar({ especialidade: valor })}
          opcaoVazia="Todas as especialidades"
          opcoes={(opcoes?.especialidades ?? []).map((e) => ({
            valor: e,
            rotulo: e,
          }))}
          disabled={!opcoes}
        />

        <SelectField
          id="filtro-modalidade"
          label="Tipo de atendimento"
          value={filtros.modalidade ?? ''}
          onChange={(valor) => filtros.atualizar({ modalidade: valor })}
          opcaoVazia="Todos os tipos"
          opcoes={OPCOES_MODALIDADE}
        />

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={filtros.somenteComVagas}
            onChange={(evento) =>
              filtros.atualizar({
                vagas: evento.target.checked ? '1' : undefined,
              })
            }
          />
          <span>Mostrar somente atendimentos com vagas</span>
        </label>
      </div>

      {chips.length > 0 && (
        <div className={styles.chips}>
          <p className="sr-only">Filtros ativos:</p>
          <ul className={styles.chipList}>
            {chips.map((chip) => (
              <li key={chip.chave}>
                <button
                  type="button"
                  className={styles.chip}
                  onClick={() => filtros.atualizar({ [chip.chave]: undefined })}
                  aria-label={`Remover filtro ${chip.rotulo}`}
                >
                  <span>{chip.rotulo}</span>
                  <Icon nome="fechar" tamanho="sm" />
                </button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" tamanho="sm" onClick={filtros.limparFiltros}>
            Limpar todos os filtros
          </Button>
        </div>
      )}
    </section>
  );
}
