import type { TomBadge } from '../components/Badge/Badge';
import type { NomeIcone } from '../components/Icon/Icon';
import type {
  CanalRetorno,
  SituacaoPedido,
  TurnoPreferido,
} from '../types/pedidos';

/** Situação do pedido (RF-096): texto + ícone + estilo, nunca só cor. */
export const SITUACOES_PEDIDO: Record<
  SituacaoPedido,
  {
    rotulo: string;
    icone: NomeIcone;
    tom: TomBadge;
    estilo: 'solido' | 'contorno' | 'tracejado';
    /** O que a situação significa, em linguagem simples. */
    explicacao: string;
  }
> = {
  enviado: {
    rotulo: 'Enviado',
    icone: 'mensagem',
    tom: 'info',
    estilo: 'contorno',
    explicacao: 'Seu pedido chegou e aguarda a unidade começar a analisar.',
  },
  'em-analise': {
    rotulo: 'Em análise',
    icone: 'ampulheta',
    tom: 'info',
    estilo: 'solido',
    explicacao: 'A unidade está vendo se há horário para você.',
  },
  confirmado: {
    rotulo: 'Confirmado',
    icone: 'circulo-verificado',
    tom: 'sucesso',
    estilo: 'solido',
    explicacao: 'A unidade confirmou o atendimento. Veja a data abaixo.',
  },
  recusado: {
    rotulo: 'Recusado',
    icone: 'circulo-x',
    tom: 'erro',
    estilo: 'tracejado',
    explicacao: 'A unidade não pôde atender este pedido. Veja o motivo abaixo.',
  },
  redirecionado: {
    rotulo: 'Encaminhado para outro canal',
    icone: 'externo',
    tom: 'aviso',
    estilo: 'contorno',
    explicacao: 'A unidade pediu que você continue por outro canal oficial.',
  },
  cancelado: {
    rotulo: 'Cancelado',
    icone: 'proibido',
    tom: 'neutro',
    estilo: 'tracejado',
    explicacao: 'Este pedido foi cancelado e não está mais em andamento.',
  },
  expirado: {
    rotulo: 'Prazo vencido',
    icone: 'relogio',
    tom: 'aviso',
    estilo: 'tracejado',
    explicacao:
      'A unidade não respondeu dentro do prazo. Procure o canal oficial abaixo.',
  },
};

/** Situações em que a unidade ainda vai responder. */
export const AGUARDANDO_RESPOSTA: SituacaoPedido[] = ['enviado', 'em-analise'];

export const TURNOS: Record<TurnoPreferido, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
};

export const CANAIS_RETORNO: Record<CanalRetorno, string> = {
  whatsapp: 'WhatsApp',
  sms: 'Mensagem de texto (SMS)',
  ligacao: 'Ligação',
};

/** Tentativas erradas seguidas antes de pausar a consulta. */
export const LIMITE_TENTATIVAS = 5;
/** Pausa depois do limite de tentativas, em segundos. */
export const PAUSA_TENTATIVAS = 5 * 60;
/** A tela esconde o pedido depois deste tempo sem uso, em minutos. */
export const MINUTOS_ATE_ENCERRAR = 10;
