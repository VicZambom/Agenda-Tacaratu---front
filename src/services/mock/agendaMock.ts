import type {
  LancamentoAgenda,
  ModalidadeAtendimento,
  UnidadeAgenda,
} from '../../types';
import { hojeIso, somarDias, deIsoData } from '../../utils/datas';

/**
 * DADOS FICTÍCIOS DE EXEMPLO — SUBSTITUIR PELA INTEGRAÇÃO COM A API.
 * Não contêm endereços, telefones nem datas oficiais. As datas são geradas a
 * partir do dia de hoje para que a agenda sempre tenha conteúdo para testar.
 */

export const unidadesAgendaMock: UnidadeAgenda[] = [
  {
    id: 'ubs-exemplo-sede',
    nome: 'Posto de saúde (UBS) — Sede',
    bairro: 'Centro',
    endereco: 'Endereço de exemplo — Centro',
    canalOficial: {
      tipo: 'telefone',
      rotulo: 'Telefone da recepção (exemplo)',
      valor: '(00) 0000-0001',
      href: 'tel:+550000000001',
    },
  },
  {
    id: 'ubs-exemplo-distrito',
    nome: 'Posto de saúde (UBS) — Distrito',
    bairro: 'Distrito',
    endereco: 'Endereço de exemplo — Distrito',
    canalOficial: {
      tipo: 'whatsapp',
      rotulo: 'WhatsApp da unidade (exemplo)',
      valor: '(00) 90000-0002',
      href: 'https://wa.me/5500900000002',
    },
  },
  {
    id: 'ubs-exemplo-rural',
    nome: 'Posto de saúde (UBS) — Zona Rural',
    bairro: 'Zona rural',
    endereco: 'Endereço de exemplo — Comunidade rural',
    canalOficial: {
      tipo: 'presencial',
      rotulo: 'Recepção da unidade',
      valor: 'Procure a recepção de segunda a sexta, das 7h às 11h',
    },
  },
];

interface ModeloServico {
  servico: string;
  descricao: string;
  especialidade: string;
  modalidade: ModalidadeAtendimento;
  documentacao: string[];
  publicoAtendido: string;
  horarios: [string, string][];
  vagas: number;
}

const DOCUMENTO = 'Documento oficial com foto';
const CARTAO_SUS = 'Cartão do SUS (se tiver)';

const MODELOS: ModeloServico[] = [
  {
    servico: 'Acompanhamento de pressão alta e diabetes',
    descricao:
      'Medida da pressão, teste de açúcar no sangue (glicemia) e conversa com a equipe sobre os remédios em uso.',
    especialidade: 'Pressão alta e diabetes',
    modalidade: 'presencial',
    documentacao: [DOCUMENTO, CARTAO_SUS, 'Receitas dos remédios que usa'],
    publicoAtendido: 'Adultos com pressão alta (hipertensão) ou diabetes',
    horarios: [['07:30', '11:00']],
    vagas: 20,
  },
  {
    servico: 'Consulta de clínica geral',
    descricao:
      'Consulta com médico ou médica da família para queixas do dia a dia.',
    especialidade: 'Clínica geral',
    modalidade: 'presencial',
    documentacao: [DOCUMENTO, CARTAO_SUS],
    publicoAtendido: 'Pessoas de todas as idades',
    horarios: [
      ['08:00', '11:30'],
      ['13:00', '16:00'],
    ],
    vagas: 16,
  },
  {
    servico: 'Pré-natal',
    descricao: 'Acompanhamento da gestação com enfermagem e equipe médica.',
    especialidade: 'Saúde da mulher',
    modalidade: 'presencial',
    documentacao: [DOCUMENTO, CARTAO_SUS, 'Caderneta da gestante'],
    publicoAtendido: 'Gestantes',
    horarios: [['08:00', '11:00']],
    vagas: 10,
  },
  {
    servico: 'Vacinação de rotina',
    descricao:
      'Aplicação das vacinas do calendário nacional, conforme a idade.',
    especialidade: 'Vacinação',
    modalidade: 'presencial',
    documentacao: [DOCUMENTO, 'Caderneta de vacinação'],
    publicoAtendido: 'Crianças, adultos e pessoas idosas',
    horarios: [['07:30', '16:00']],
    vagas: 40,
  },
  {
    servico: 'Atendimento de saúde bucal',
    descricao: 'Avaliação, limpeza e tratamento com dentista.',
    especialidade: 'Saúde bucal',
    modalidade: 'presencial',
    documentacao: [DOCUMENTO, CARTAO_SUS],
    publicoAtendido: 'Pessoas de todas as idades',
    horarios: [['13:00', '16:30']],
    vagas: 8,
  },
  {
    servico: 'Acompanhamento da criança (puericultura)',
    descricao: 'Peso, altura, desenvolvimento e vacinas da criança até 2 anos.',
    especialidade: 'Saúde da criança',
    modalidade: 'presencial',
    documentacao: ['Caderneta da criança', 'Documento do responsável'],
    publicoAtendido: 'Crianças de 0 a 2 anos',
    horarios: [['08:00', '11:00']],
    vagas: 12,
  },
  {
    servico: 'Visita em casa para pessoas acamadas',
    descricao:
      'A equipe vai até a casa de quem não consegue ir ao posto. Peça a visita pelo canal oficial.',
    especialidade: 'Atenção domiciliar',
    modalidade: 'domiciliar',
    documentacao: [CARTAO_SUS, 'Receitas dos remédios que usa'],
    publicoAtendido: 'Pessoas acamadas ou com dificuldade para andar',
    horarios: [['13:30', '17:00']],
    vagas: 6,
  },
  {
    servico: 'Mutirão de saúde na comunidade',
    descricao:
      'Equipe itinerante com medida de pressão, glicemia, vacinas e orientação.',
    especialidade: 'Pressão alta e diabetes',
    modalidade: 'itinerante',
    documentacao: [DOCUMENTO, CARTAO_SUS],
    publicoAtendido: 'Moradores da comunidade',
    horarios: [['08:00', '12:00']],
    vagas: 50,
  },
  {
    servico: 'Orientação de enfermagem por telefone',
    descricao:
      'Tire dúvidas sobre curativos, remédios e cuidados sem sair de casa.',
    especialidade: 'Enfermagem',
    modalidade: 'teleatendimento',
    documentacao: [CARTAO_SUS],
    publicoAtendido: 'Pessoas já atendidas pela unidade',
    horarios: [['14:00', '16:00']],
    vagas: 15,
  },
];

/** Quais modelos cada unidade oferece em cada dia da semana (1 = segunda). */
const GRADE: Record<string, Record<number, number[]>> = {
  'ubs-exemplo-sede': {
    1: [0, 1, 3],
    2: [2, 4, 8],
    3: [1, 3, 5],
    4: [0, 4, 6],
    5: [1, 3, 8],
  },
  'ubs-exemplo-distrito': {
    1: [1, 5],
    2: [0, 3],
    3: [2, 6],
    4: [1, 3],
    5: [4],
  },
  'ubs-exemplo-rural': {
    2: [1, 3],
    4: [0, 7],
    6: [7],
  },
};

/** Número pseudoaleatório estável (mesma entrada → mesma saída). */
function pseudoAleatorio(semente: string): number {
  let hash = 0;
  for (let i = 0; i < semente.length; i += 1) {
    hash = (hash * 31 + semente.charCodeAt(i)) >>> 0;
  }
  return (hash % 1000) / 1000;
}

function gerarLancamentos(): LancamentoAgenda[] {
  const hoje = hojeIso();
  const lancamentos: LancamentoAgenda[] = [];

  for (let deslocamento = -7; deslocamento <= 28; deslocamento += 1) {
    const data = somarDias(hoje, deslocamento);
    const diaSemana = deIsoData(data).getDay();

    for (const unidade of unidadesAgendaMock) {
      const modelos = GRADE[unidade.id][diaSemana] ?? [];

      modelos.forEach((indiceModelo) => {
        const modelo = MODELOS[indiceModelo];
        modelo.horarios.forEach(([inicio, fim], indiceHorario) => {
          const id = `lan-${unidade.id.replace('ubs-exemplo-', '')}-${data}-${indiceModelo}-${indiceHorario}`;
          const sorte = pseudoAleatorio(id);
          const cancelado = sorte > 0.94;
          const esgotado = !cancelado && sorte > 0.78;
          const vagasDisponiveis = esgotado
            ? 0
            : Math.max(1, Math.round(modelo.vagas * (1 - sorte)));

          lancamentos.push({
            id,
            servico: modelo.servico,
            descricao: modelo.descricao,
            unidadeId: unidade.id,
            especialidade: modelo.especialidade,
            modalidade: modelo.modalidade,
            data,
            horaInicio: inicio,
            horaFim: fim,
            documentacao: modelo.documentacao,
            publicoAtendido: modelo.publicoAtendido,
            situacao: cancelado
              ? 'cancelado'
              : esgotado
                ? 'esgotado'
                : 'vagas-disponiveis',
            vagasTotal: modelo.vagas,
            vagasDisponiveis: cancelado ? 0 : vagasDisponiveis,
            motivoCancelamento: cancelado
              ? 'Profissional em capacitação. Procure a unidade para remarcar.'
              : undefined,
            observacao:
              modelo.modalidade === 'domiciliar'
                ? 'A visita é feita conforme a área de cobertura do agente comunitário.'
                : undefined,
            atualizadoEm: `${somarDias(hoje, -1)}T16:20:00`,
            responsavel: `Coordenação da ${unidade.nome}`,
          });
        });
      });
    }
  }

  return lancamentos;
}

export const lancamentosAgendaMock: LancamentoAgenda[] = gerarLancamentos();
