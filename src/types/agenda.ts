/**
 * Tipos da Agenda de serviços (módulo M2 da especificação).
 * Base: RF-012 (filtros), RF-013 (dados do lançamento), RF-014 (situação),
 * RF-015 / RF-087 (canal oficial) e RF-019 (lista e calendário).
 */

/** Situação de um lançamento (RF-014). Sempre exibida com texto e ícone (RNF-ACC-10). */
export type SituacaoLancamento =
  'vagas-disponiveis' | 'esgotado' | 'cancelado' | 'encerrado';

/** Modalidade de atendimento usada no filtro da agenda (RF-012). */
export type ModalidadeAtendimento =
  'presencial' | 'domiciliar' | 'itinerante' | 'teleatendimento';

/** Formas de visualização da agenda (RF-019). */
export type VisualizacaoAgenda = 'lista' | 'dia' | 'semana';

/** Canal oficial para o cidadão marcar ou tirar dúvidas (RF-015 / RF-087). */
export interface CanalOficial {
  tipo: 'telefone' | 'whatsapp' | 'presencial' | 'site';
  rotulo: string;
  valor: string;
  /** Link pronto (tel:, https://wa.me/...). Ausente para atendimento presencial. */
  href?: string;
}

/** Unidade de saúde que oferta lançamentos na agenda. */
export interface UnidadeAgenda {
  id: string;
  nome: string;
  bairro: string;
  endereco: string;
  canalOficial: CanalOficial;
}

/** Um lançamento (oferta de serviço em data e horário) da agenda (RF-013). */
export interface LancamentoAgenda {
  id: string;
  servico: string;
  descricao: string;
  unidadeId: string;
  especialidade: string;
  modalidade: ModalidadeAtendimento;
  /** Data no formato ISO curto: AAAA-MM-DD. */
  data: string;
  /** Hora no formato HH:MM. */
  horaInicio: string;
  horaFim: string;
  documentacao: string[];
  publicoAtendido: string;
  situacao: SituacaoLancamento;
  vagasTotal: number;
  vagasDisponiveis: number;
  observacao?: string;
  motivoCancelamento?: string;
  /** Data e hora ISO da última atualização (RF-008). */
  atualizadoEm: string;
  /** Unidade ou setor responsável pela informação (RF-008). */
  responsavel: string;
}

/** Lançamento já unido aos dados da unidade, pronto para exibir. */
export interface LancamentoComUnidade extends LancamentoAgenda {
  unidade: UnidadeAgenda;
}

/** Filtros aceitos pela consulta da agenda (RF-012 + situação RF-014). */
export interface FiltrosAgenda {
  /** Primeiro dia do período consultado (AAAA-MM-DD). */
  dataInicio: string;
  /** Último dia do período consultado (AAAA-MM-DD), inclusive. */
  dataFim: string;
  unidadeId?: string;
  especialidade?: string;
  modalidade?: ModalidadeAtendimento;
  situacao?: SituacaoLancamento;
  busca?: string;
}

/** Opções que alimentam os campos de filtro. */
export interface OpcoesFiltroAgenda {
  unidades: UnidadeAgenda[];
  especialidades: string[];
}
