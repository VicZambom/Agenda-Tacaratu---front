import type { Lancamento } from '../pages/Agenda/consulta';

/** Situação das vagas de um lançamento (RF-014). */
export type SituacaoLancamento =
  'disponivel' | 'esgotado' | 'cancelado' | 'encerrado';

/** O que foi feito no lançamento, para o registro de alterações (RF-016). */
export type AcaoLancamento = 'criado' | 'editado' | 'cancelado' | 'reagendado';

export interface RegistroAlteracao {
  id: string;
  acao: AcaoLancamento;
  /** Data e hora ISO da alteração. */
  em: string;
  /** Nome de quem alterou. */
  por: string;
  /** Resumo em linguagem simples, ex.: "Data: 04/01 → 05/01". */
  detalhe?: string;
}

/** Lançamento como o painel enxerga: o público + controle interno. */
export interface LancamentoAdmin extends Lancamento {
  situacao: SituacaoLancamento;
  historico: RegistroAlteracao[];
  motivoCancelamento?: string | null;
  /** Data e horário anteriores, quando o lançamento foi reagendado. */
  reagendadoDe?: { data: string; inicio: string } | null;
}

/** Campos que a equipe preenche no cadastro e na edição. */
export interface DadosLancamento {
  unidadeId: string;
  especialidadeId: string;
  servico: string;
  data: string;
  inicio: string;
  modalidade: string;
  local: string;
  bairro: string;
  /** Texto do campo; vazio quando não há limite informado. */
  capacidade: string;
  situacao: Exclude<SituacaoLancamento, 'cancelado'>;
  descricao: string;
  publico: string;
  documentos: string[];
  canalTipo: TipoCanalAgendamento;
  canalValor: string;
  canalValidado: boolean;
}

/** Canais aceitos pela Agenda pública para orientar o agendamento (RF-015). */
export type TipoCanalAgendamento =
  'presencial' | 'telefone' | 'whatsapp' | 'portal';

export interface FiltrosAgendaAdmin {
  busca: string;
  unidadeId: string;
  situacao: SituacaoLancamento | '';
  /** AAAA-MM-DD; vazio = sem limite. */
  de: string;
  ate: string;
}
