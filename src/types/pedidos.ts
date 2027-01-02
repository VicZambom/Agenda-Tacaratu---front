import type { TipoCanal } from './canais';

/**
 * Situação do pedido de agendamento vista pelo cidadão (RF-096), mais o
 * redirecionamento para outro canal decidido pela unidade (RF-095).
 */
export type SituacaoPedido =
  | 'enviado'
  | 'em-analise'
  | 'confirmado'
  | 'recusado'
  | 'redirecionado'
  | 'cancelado'
  | 'expirado';

export type TurnoPreferido = 'manha' | 'tarde';

/** Canal pelo qual a unidade dá o retorno ao cidadão (RF-093). */
export type CanalRetorno = 'whatsapp' | 'sms' | 'ligacao';

export interface CanalPublico {
  tipo: TipoCanal;
  /** Número, link, e-mail ou orientação, como "Procure a recepção". */
  valor: string;
}

/** Um passo da linha do tempo do pedido. */
export interface EventoPedido {
  situacao: SituacaoPedido;
  /** Data e hora ISO. */
  em: string;
}

/**
 * O que a tela de acompanhamento recebe da API. Só o mínimo para o cidadão
 * entender a situação (RNF-LGPD-14): sem nome, sem motivo da consulta e com
 * o contato mascarado. Nome de servidor também não aparece: quem responde é
 * a unidade.
 */
export interface PedidoAcompanhamento {
  protocolo: string;
  situacao: SituacaoPedido;
  /** Datas e horas ISO. */
  enviadoEm: string;
  atualizadoEm: string;
  prazoResposta: string;
  unidade: { nome: string; endereco: string };
  /** Opcional no pedido (RNF-LGPD-14). */
  especialidade: string | null;
  preferencia: { data: string | null; turno: TurnoPreferido | null };
  retorno: { canal: CanalRetorno; contatoMascarado: string };
  /** Mensagem da unidade ao cidadão, quando já respondeu. */
  resposta: { texto: string; em: string } | null;
  /** Data, horário e local, quando a unidade confirma. */
  consulta: { data: string; horario: string; local: string } | null;
  /** Obrigatória quando a unidade recusa (RF-095). */
  justificativaRecusa: string | null;
  /** Canal indicado pela unidade quando redireciona (RF-095). */
  redirecionamento: (CanalPublico & { orientacao: string }) | null;
  /** Canal oficial da unidade, sempre visível (RF-096). */
  canalOficial: CanalPublico;
  historico: EventoPedido[];
}

/** Dados que a pessoa digita para ver o pedido. */
export interface ConsultaPedido {
  protocolo: string;
  /** 4 últimos dígitos do telefone informado no pedido. */
  digitos: string;
}

export type ResultadoConsultaPedido =
  | { estado: 'encontrado'; pedido: PedidoAcompanhamento }
  | { estado: 'nao-encontrado' }
  | { estado: 'indisponivel' };

/** Função que busca o pedido (API real ou mock de desenvolvimento). */
export type ConsultarPedido = (
  consulta: ConsultaPedido,
) => Promise<ResultadoConsultaPedido>;
