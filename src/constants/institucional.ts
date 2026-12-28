import type {
  ConfiguracaoInstitucional,
  FinalidadeContato,
  SecaoInicio,
} from '../types/institucional';

export const FINALIDADES_CONTATO: Record<
  FinalidadeContato,
  { rotulo: string; descricao: string }
> = {
  atendimento: {
    rotulo: 'Atendimento',
    descricao: 'Dúvidas e informações sobre os serviços.',
  },
  ouvidoria: {
    rotulo: 'Ouvidoria',
    descricao: 'Reclamações, sugestões e elogios.',
  },
  denuncia: {
    rotulo: 'Denúncia',
    descricao: 'Irregularidades no atendimento de saúde.',
  },
};

export const SECOES_INICIO: Record<
  SecaoInicio,
  { rotulo: string; descricao: string }
> = {
  campanha: {
    rotulo: 'Campanha do mês',
    descricao: 'Destaque da campanha de saúde vigente.',
  },
  unidades: {
    rotulo: 'Unidades de saúde',
    descricao: 'Busca das unidades e dos horários com vagas.',
  },
  agendamento: {
    rotulo: 'Como solicitar atendimento',
    descricao: 'Passo a passo para pedir atendimento.',
  },
};

/**
 * Dados institucionais que acompanham a implantação (RF-084).
 * Campos com "(00)" ou "exemplo.gov.br" são provisórios: a Secretaria
 * confirma os valores oficiais pelo painel (Configurações).
 */
export const INSTITUCIONAL_PADRAO: ConfiguracaoInstitucional = {
  orgao: {
    nome: 'Secretaria Municipal de Saúde de Tacaratu',
    endereco: 'Endereço a confirmar pela Secretaria, Centro, Tacaratu – PE',
    telefone: '(00) 0000-0000',
    email: 'saude@exemplo.gov.br',
    inicioAtendimento: '07:30',
    fimAtendimento: '13:30',
    diasAtendimento: 'Segunda a sexta-feira',
  },
  textos: {
    apresentacao:
      'Consulte a agenda pública de saúde de Tacaratu – PE. A consulta não garante vaga.',
    avisoEducativo:
      'Esta informação possui caráter educativo e de orientação do serviço municipal, não substituindo o atendimento ou parecer médico individualizado.',
  },
  contatos: [
    {
      id: 'c1',
      finalidade: 'atendimento',
      rotulo: 'Canais da Prefeitura',
      tipo: 'portal',
      valor: 'https://www.tacaratu.pe.gov.br/contato',
      validadoSMS: false,
    },
    {
      id: 'c2',
      finalidade: 'ouvidoria',
      rotulo: 'Ouvidoria do município',
      tipo: 'portal',
      valor: 'https://www.tacaratu.pe.gov.br/transparencia/cidadao/ouvidoria',
      validadoSMS: false,
    },
    {
      id: 'c3',
      finalidade: 'denuncia',
      rotulo: 'Disque Saúde (Ouvidoria do SUS)',
      tipo: 'telefone',
      valor: '136',
      validadoSMS: false,
    },
  ],
  links: [
    {
      id: 'l1',
      rotulo: 'Portal da Prefeitura de Tacaratu',
      url: 'https://www.tacaratu.pe.gov.br',
    },
  ],
  ordemInicio: ['campanha', 'unidades', 'agendamento'],
};

/** "07:30 às 13:30" */
export function horarioAtendimento(
  orgao: ConfiguracaoInstitucional['orgao'],
): string {
  return `${orgao.inicioAtendimento} às ${orgao.fimAtendimento}`;
}
