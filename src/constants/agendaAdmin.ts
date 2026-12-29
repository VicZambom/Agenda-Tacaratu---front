import type { NomeIcone } from '../components/Icon/Icon';
import type { TomBadge } from '../components/Badge/Badge';
import type {
  AcaoLancamento,
  SituacaoLancamento,
  TipoCanalAgendamento,
} from '../types/agendaAdmin';

/** Situação das vagas (RF-014): texto + ícone + estilo, nunca só cor. */
export const SITUACOES: Record<
  SituacaoLancamento,
  {
    rotulo: string;
    icone: NomeIcone;
    tom: TomBadge;
    estilo: 'solido' | 'contorno' | 'tracejado';
  }
> = {
  disponivel: {
    rotulo: 'Vagas disponíveis',
    icone: 'circulo-verificado',
    tom: 'sucesso',
    estilo: 'solido',
  },
  esgotado: {
    rotulo: 'Vagas esgotadas',
    icone: 'proibido',
    tom: 'aviso',
    estilo: 'contorno',
  },
  cancelado: {
    rotulo: 'Cancelado',
    icone: 'circulo-x',
    tom: 'erro',
    estilo: 'tracejado',
  },
  encerrado: {
    rotulo: 'Encerrado',
    icone: 'relogio',
    tom: 'neutro',
    estilo: 'contorno',
  },
};

export const ACOES_LANCAMENTO: Record<AcaoLancamento, string> = {
  criado: 'Cadastrado',
  editado: 'Editado',
  cancelado: 'Cancelado',
  reagendado: 'Reagendado',
};

export const CANAIS_AGENDAMENTO: Record<
  TipoCanalAgendamento,
  { rotulo: string; dica: string }
> = {
  presencial: {
    rotulo: 'Na unidade (presencial)',
    dica: 'Orientação, como: Procure a recepção da unidade.',
  },
  telefone: { rotulo: 'Telefone', dica: 'Com DDD, como (87) 0000-0000.' },
  whatsapp: {
    rotulo: 'WhatsApp',
    dica: 'Número com DDD, como (87) 90000-0000.',
  },
  portal: {
    rotulo: 'Portal oficial',
    dica: 'Endereço completo, começando com https://',
  },
};
