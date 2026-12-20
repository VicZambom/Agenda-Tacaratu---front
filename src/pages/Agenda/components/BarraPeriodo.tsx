import { Button } from '../../../components/Button/Button';
import { Icon, type NomeIcone } from '../../../components/Icon/Icon';
import { ROTULOS_VISUALIZACAO } from '../../../constants/agenda';
import type { VisualizacaoAgenda } from '../../../types';
import { formatarPeriodo, hojeIso } from '../../../utils/datas';
import type { useFiltrosAgenda } from '../useFiltrosAgenda';
import styles from './BarraPeriodo.module.css';

const ICONES_VISUALIZACAO: Record<VisualizacaoAgenda, NomeIcone> = {
  lista: 'lista',
  dia: 'agenda',
  semana: 'semana',
};

const TEXTO_PASSO: Record<
  VisualizacaoAgenda,
  { anterior: string; proximo: string }
> = {
  lista: { anterior: '14 dias antes', proximo: 'Próximos 14 dias' },
  dia: { anterior: 'Dia anterior', proximo: 'Próximo dia' },
  semana: { anterior: 'Semana anterior', proximo: 'Próxima semana' },
};

export interface BarraPeriodoProps {
  filtros: ReturnType<typeof useFiltrosAgenda>;
  idTitulo: string;
}

/**
 * Título do período + navegação (anterior / hoje / próximo) + troca entre
 * lista, dia e semana (RF-019).
 */
export function BarraPeriodo({ filtros, idTitulo }: BarraPeriodoProps) {
  const { periodo, visualizacao } = filtros;
  const passo = TEXTO_PASSO[visualizacao];
  const ehHoje = filtros.data === hojeIso();

  return (
    <div className={styles.bar}>
      <h2 id={idTitulo} className={styles.title}>
        {formatarPeriodo(periodo.inicio, periodo.fim)}
      </h2>

      <div className={styles.controls} data-print="ocultar">
        <div className={styles.group} role="group" aria-label="Mudar o período">
          <Button
            variant="outline"
            tamanho="sm"
            icone={<Icon nome="seta-esquerda" tamanho="sm" />}
            onClick={() => filtros.deslocarPeriodo(-1)}
          >
            {passo.anterior}
          </Button>
          <Button
            variant="outline"
            tamanho="sm"
            onClick={() => filtros.atualizar({ data: undefined })}
            disabled={ehHoje}
          >
            Hoje
          </Button>
          <Button
            variant="outline"
            tamanho="sm"
            iconeFinal={<Icon nome="seta-direita" tamanho="sm" />}
            onClick={() => filtros.deslocarPeriodo(1)}
          >
            {passo.proximo}
          </Button>
        </div>

        <div
          className={styles.segmented}
          role="group"
          aria-label="Forma de ver a agenda"
        >
          {(Object.keys(ROTULOS_VISUALIZACAO) as VisualizacaoAgenda[]).map(
            (opcao) => {
              const ativo = visualizacao === opcao;
              return (
                <button
                  key={opcao}
                  type="button"
                  aria-pressed={ativo}
                  className={`${styles.segment} ${ativo ? styles.segmentActive : ''}`.trim()}
                  onClick={() =>
                    filtros.atualizar({
                      ver: opcao === 'lista' ? undefined : opcao,
                    })
                  }
                >
                  <Icon nome={ICONES_VISUALIZACAO[opcao]} tamanho="sm" />
                  <span>{ROTULOS_VISUALIZACAO[opcao]}</span>
                </button>
              );
            },
          )}
        </div>
      </div>
    </div>
  );
}
