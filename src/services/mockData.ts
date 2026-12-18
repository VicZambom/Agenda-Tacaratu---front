import type { CampanhaMensal, UnidadeSaude } from '../types';

/**
 * CONTEÚDO DE EXEMPLO DA CAMPANHA DO MÊS.
 * Os textos abaixo devem ser revisados pela equipe de saúde de Tacaratu
 * antes da publicação oficial.
 */
export const campanhaAtual: CampanhaMensal = {
  overline: 'Campanha do mês • Tacaratu — PE',
  titulo: 'Cuide da pressão alta e do diabetes no posto de saúde',
  subtitulo:
    'Cuidar da pressão alta (hipertensão) e do diabetes evita problemas maiores. Você pode ver os postos de saúde sem criar conta; para marcar consulta pelo site, basta entrar com seu e-mail ou conta Gov.br.',
  tituloServicos: 'O que você encontra nesta campanha',
  servicos: [
    'Medir a pressão',
    'Ver o açúcar no sangue (glicemia)',
    'Consultas de rotina e renovação de receita',
    'Conversa e orientação com a enfermagem',
  ],
  observacaoCuidado:
    'Leve um documento com foto e, se tiver, o cartão do SUS quando for ao posto de saúde (UBS).',
};

/**
 * DADOS FICTÍCIOS DE EXEMPLO — SUBSTITUIR PELA INTEGRAÇÃO COM A API.
 *
 * Esta lista serve apenas para visualizar a tela inicial e testar busca e filtros
 * enquanto o back-end ainda não está conectado.
 * Não contém endereços reais, telefones, datas oficiais ou nomes de profissionais.
 */
export const unidadesSaudeMock: UnidadeSaude[] = [
  {
    id: 'ubs-exemplo-sede',
    nome: 'Posto de saúde (UBS) — Sede',
    nomeLocal: 'Sede',
    area: 'urbana',
    regiaoLabel: 'Cidade',
    endereco: 'Endereço de exemplo — Centro',
    atendeCampanha: true,
    horarios: [
      {
        id: 'hor-101',
        data: 'Manhã',
        hora: '08:00',
        especialidade: 'Pressão alta e diabetes',
        disponivel: true,
        atendimentoCampanha: true,
      },
      {
        id: 'hor-102',
        data: 'Manhã',
        hora: '09:30',
        especialidade: 'Enfermagem',
        disponivel: true,
      },
    ],
  },
  {
    id: 'ubs-exemplo-distrito',
    nome: 'Posto de saúde (UBS) — Distrito',
    nomeLocal: 'Distrito',
    area: 'distrito',
    regiaoLabel: 'Distrito',
    endereco: 'Endereço de exemplo — Distrito',
    atendeCampanha: true,
    horarios: [
      {
        id: 'hor-201',
        data: 'Manhã',
        hora: '10:00',
        especialidade: 'Pressão alta e diabetes',
        disponivel: true,
        atendimentoCampanha: true,
      },
      {
        id: 'hor-202',
        data: 'Tarde',
        hora: '14:00',
        especialidade: 'Clínica geral',
        disponivel: false,
      },
    ],
  },
  {
    id: 'ubs-exemplo-rural',
    nome: 'Posto de saúde (UBS) — Zona Rural',
    nomeLocal: 'Zona Rural',
    area: 'rural',
    regiaoLabel: 'Zona rural',
    endereco: 'Endereço de exemplo — Comunidade rural',
    atendeCampanha: false,
    horarios: [
      {
        id: 'hor-301',
        data: 'Manhã',
        hora: '08:30',
        especialidade: 'Clínica geral',
        disponivel: false,
      },
      {
        id: 'hor-302',
        data: 'Tarde',
        hora: '13:30',
        especialidade: 'Cuidados preventivos',
        disponivel: false,
      },
    ],
  },
];
