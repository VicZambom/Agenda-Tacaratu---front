import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DIAS_VISAO_LISTA } from '../../constants/agenda';
import type {
  FiltrosAgenda,
  ModalidadeAtendimento,
  VisualizacaoAgenda,
} from '../../types';
import {
  hojeIso,
  inicioDaSemana,
  isoDataValida,
  somarDias,
} from '../../utils/datas';

const VISUALIZACOES: VisualizacaoAgenda[] = ['lista', 'dia', 'semana'];
const MODALIDADES: ModalidadeAtendimento[] = [
  'presencial',
  'domiciliar',
  'itinerante',
  'teleatendimento',
];

/** Nomes curtos dos parâmetros na URL (ex.: /agenda?ver=semana&unidade=...). */
export type ParametroAgenda =
  'data' | 'ver' | 'unidade' | 'especialidade' | 'modalidade' | 'vagas';

/**
 * Guarda os filtros da agenda na URL. Assim a pessoa pode compartilhar o link
 * (ex.: por WhatsApp) e, ao voltar do detalhe, a busca continua igual (RF-006).
 */
export function useFiltrosAgenda() {
  const [params, setParams] = useSearchParams();

  const dataParam = params.get('data');
  const data = isoDataValida(dataParam) ? dataParam : hojeIso();
  const verParam = params.get('ver') as VisualizacaoAgenda | null;
  const visualizacao: VisualizacaoAgenda =
    verParam && VISUALIZACOES.includes(verParam) ? verParam : 'lista';
  const modalidadeParam = params.get(
    'modalidade',
  ) as ModalidadeAtendimento | null;
  const modalidade =
    modalidadeParam && MODALIDADES.includes(modalidadeParam)
      ? modalidadeParam
      : undefined;
  const unidadeId = params.get('unidade') ?? undefined;
  const especialidade = params.get('especialidade') ?? undefined;
  const somenteComVagas = params.get('vagas') === '1';

  const periodo = useMemo(() => {
    if (visualizacao === 'dia') return { inicio: data, fim: data };
    if (visualizacao === 'semana') {
      const inicio = inicioDaSemana(data);
      return { inicio, fim: somarDias(inicio, 6) };
    }
    return { inicio: data, fim: somarDias(data, DIAS_VISAO_LISTA - 1) };
  }, [data, visualizacao]);

  const filtros = useMemo<FiltrosAgenda>(
    () => ({
      dataInicio: periodo.inicio,
      dataFim: periodo.fim,
      unidadeId,
      especialidade,
      modalidade,
      situacao: somenteComVagas ? 'vagas-disponiveis' : undefined,
    }),
    [periodo, unidadeId, especialidade, modalidade, somenteComVagas],
  );

  /** Altera um ou mais parâmetros; valor vazio remove o parâmetro da URL. */
  const atualizar = useCallback(
    (mudancas: Partial<Record<ParametroAgenda, string | undefined>>) => {
      setParams(
        (anteriores) => {
          const novos = new URLSearchParams(anteriores);
          Object.entries(mudancas).forEach(([chave, valor]) => {
            if (valor) novos.set(chave, valor);
            else novos.delete(chave);
          });
          return novos;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  /** Avança ou volta um período inteiro (1 dia, 1 semana ou 14 dias). */
  const deslocarPeriodo = useCallback(
    (direcao: 1 | -1) => {
      const passo =
        visualizacao === 'dia'
          ? 1
          : visualizacao === 'semana'
            ? 7
            : DIAS_VISAO_LISTA;
      atualizar({ data: somarDias(data, passo * direcao) });
    },
    [atualizar, data, visualizacao],
  );

  const limparFiltros = useCallback(() => {
    atualizar({
      unidade: undefined,
      especialidade: undefined,
      modalidade: undefined,
      vagas: undefined,
    });
  }, [atualizar]);

  const totalFiltrosAtivos = [
    unidadeId,
    especialidade,
    modalidade,
    somenteComVagas || undefined,
  ].filter(Boolean).length;

  return {
    data,
    visualizacao,
    unidadeId,
    especialidade,
    modalidade,
    somenteComVagas,
    periodo,
    filtros,
    totalFiltrosAtivos,
    /** Query string atual, para montar links que preservam a busca. */
    queryString: params.toString(),
    atualizar,
    deslocarPeriodo,
    limparFiltros,
  };
}
