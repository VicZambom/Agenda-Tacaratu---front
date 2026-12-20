import type {
  ModalidadeAtendimento,
  SituacaoLancamento,
  VisualizacaoAgenda,
} from '../types';

/** Textos da situação de cada lançamento (RF-014), em linguagem simples. */
export const ROTULOS_SITUACAO: Record<
  SituacaoLancamento,
  { rotulo: string; descricao: string }
> = {
  'vagas-disponiveis': {
    rotulo: 'Vagas disponíveis',
    descricao: 'Ainda há vagas. Confirme pelo canal oficial da unidade.',
  },
  esgotado: {
    rotulo: 'Esgotado',
    descricao: 'Todas as vagas deste dia já foram preenchidas.',
  },
  cancelado: {
    rotulo: 'Cancelado',
    descricao: 'Este atendimento não vai acontecer na data marcada.',
  },
  encerrado: {
    rotulo: 'Encerrado',
    descricao: 'A data deste atendimento já passou.',
  },
};

export const ROTULOS_MODALIDADE: Record<ModalidadeAtendimento, string> = {
  presencial: 'Presencial na unidade',
  domiciliar: 'Visita em casa',
  itinerante: 'Ação itinerante',
  teleatendimento: 'Atendimento por telefone',
};

export const ROTULOS_VISUALIZACAO: Record<VisualizacaoAgenda, string> = {
  lista: 'Lista',
  dia: 'Dia',
  semana: 'Semana',
};

/** Quantos dias a visão em lista mostra a partir da data escolhida. */
export const DIAS_VISAO_LISTA = 14;
