import type { AgendaProps } from '../pages/Agenda/Agenda';
import { hoje, somarDias, type Lancamento } from '../pages/Agenda/consulta.ts';
import { unidades } from './unidades.ts';
import { especialidades } from './especialidades.ts';

const referencia = new Date();
const dia = hoje(referencia);

function diaUtil(inicio: string, passo = 1) {
  let data = somarDias(inicio, passo);
  while ([0, 6].includes(new Date(data).getUTCDay())) {
    data = somarDias(data, passo);
  }
  return data;
}

const primeiro = diaUtil(dia);
const segundo = diaUtil(primeiro);
const terceiro = diaUtil(segundo);

function atendimento(
  item: Pick<
    Lancamento,
    | 'id'
    | 'unidadeId'
    | 'especialidadeId'
    | 'servico'
    | 'data'
    | 'inicio'
    | 'situacao'
    | 'descricao'
    | 'capacidade'
    | 'publico'
  >,
  ponto?: { local: string; bairro: string },
): Lancamento {
  const unidade = unidades.find((u) => u.id === item.unidadeId)!;
  return {
    ...item,
    bairro: ponto ? ponto.bairro : (unidade.bairro ?? null),
    local:
      ponto?.local ??
      [unidade.endereco, unidade.bairro, unidade.localidade].join(', '),
    modalidade: ponto ? 'volante' : 'presencial',
    documentos: ['Documento com foto', 'Cartão do SUS, se tiver'],
    atualizadoEm: referencia.toISOString(),
    canal: {
      tipo: 'presencial',
      valor: ponto
        ? 'Procure a equipe no local do atendimento.'
        : 'Procure a recepção da unidade.',
      validadoSMS: true,
    },
  };
}

const itens = [
  atendimento({
    id: 'a0',
    unidadeId: 'u1',
    especialidadeId: 'e1',
    servico: 'Vacinação',
    descricao:
      'A equipe confere a caderneta e atualiza as vacinas. Leve a caderneta, se tiver.',
    publico: 'Crianças e adultos',
    capacidade: 30,
    data: primeiro,
    inicio: '08:00',
    situacao: 'disponivel',
  }),
  atendimento(
    {
      id: 'a1',
      unidadeId: 'u2',
      especialidadeId: 'e1',
      servico: 'Consulta de enfermagem',
      descricao: 'Converse com a equipe sobre os cuidados do dia a dia.',
      publico: 'Moradores de Serra Clara',
      capacidade: 12,
      data: primeiro,
      inicio: '09:00',
      situacao: 'esgotado',
    },
    {
      local: 'Escola da comunidade, Estrada dos Ipês, km 1, Serra Clara',
      bairro: 'Zona rural',
    },
  ),
  atendimento({
    id: 'a2',
    unidadeId: 'u3',
    especialidadeId: 'e2',
    servico: 'Atendimento odontológico',
    descricao: 'Avaliação dos dentes e da gengiva.',
    publico: 'Adultos',
    capacidade: 10,
    data: primeiro,
    inicio: '10:00',
    situacao: 'cancelado',
  }),
  atendimento({
    id: 'a3',
    unidadeId: 'u1',
    especialidadeId: 'e3',
    servico: 'Consulta médica',
    descricao: 'Consulta para acompanhar a saúde de adultos.',
    publico: 'Pessoas a partir de 18 anos',
    capacidade: 15,
    data: diaUtil(dia, -1),
    inicio: '14:00',
    situacao: 'encerrado',
  }),
  atendimento(
    {
      id: 'a4',
      unidadeId: 'u2',
      especialidadeId: 'e1',
      servico: 'Vacinação',
      descricao:
        'A equipe vai conferir e atualizar as vacinas. Leve a caderneta, se tiver.',
      publico: 'Moradores de Serra Clara',
      capacidade: 25,
      data: segundo,
      inicio: '08:30',
      situacao: 'disponivel',
    },
    {
      local: 'Salão da comunidade, Estrada dos Ipês, km 3, Serra Clara',
      bairro: 'Zona rural',
    },
  ),
  atendimento({
    id: 'a5',
    unidadeId: 'u3',
    especialidadeId: 'e3',
    servico: 'Clínica geral',
    descricao: 'Consulta médica para avaliar como está a sua saúde.',
    publico: 'Adultos e idosos',
    capacidade: 16,
    data: segundo,
    inicio: '13:30',
    situacao: 'esgotado',
  }),
  atendimento({
    id: 'a6',
    unidadeId: 'u1',
    especialidadeId: 'e2',
    servico: 'Atendimento odontológico',
    descricao: 'Consulta para avaliar a saúde da boca e orientar a escovação.',
    publico: 'Crianças acompanhadas por um responsável',
    capacidade: 8,
    data: terceiro,
    inicio: '09:30',
    situacao: 'disponivel',
  }),
];

const agenda: AgendaProps = {
  catalogo: {
    unidades,
    especialidades,
    bairros: Array.from(
      new Set(itens.flatMap(({ bairro }) => (bairro ? [bairro] : []))),
      (nome) => ({ id: nome, nome }),
    ),
  },
  leitura: { estado: 'pronto', itens },
  onConsultar: async ({ id, signal }) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    signal.throwIfAborted();
    return {
      estado: 'pronto',
      itens: id ? itens.filter((i) => i.id === id) : itens,
    };
  },
};

/** Lançamentos de exemplo; o painel (T-19) parte deles. */
export { itens as lancamentosExemplo };

export const dados = { agenda };
