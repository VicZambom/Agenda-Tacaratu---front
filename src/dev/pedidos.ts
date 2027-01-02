import { hoje, somarDias } from '../pages/Agenda/consulta.ts';
import type { ConsultarPedido, PedidoAcompanhamento } from '../types/pedidos';
import { normalizarProtocolo, resumoSha256 } from '../utils/pedidos';
import { unidades } from './unidades.ts';

/**
 * Pedidos de agendamento FICTÍCIOS, só para desenvolvimento (T-25).
 * Nenhum dado real: telefones mascarados e textos de exemplo.
 *
 * Para testar em /acompanhar, use o protocolo e os 4 dígitos:
 *   TAC-2026-000101 + 1111  → Em análise
 *   TAC-2026-000102 + 2222  → Confirmado
 *   TAC-2026-000103 + 3333  → Recusado (com justificativa)
 *   TAC-2026-000104 + 4444  → Encaminhado para outro canal
 *   TAC-2026-000105 + 5555  → Prazo vencido
 *   TAC-2026-000106 + 6666  → Enviado
 *   TAC-2026-000107 + 7777  → Cancelado
 *
 * Os dígitos não ficam em texto: guardamos o resumo SHA-256 de
 * "PROTOCOLO:DIGITOS", como o servidor deve fazer.
 */

const dia = hoje();

/** Data e hora ISO no fuso de Recife (UTC−3). */
function momento(deltaDias: number, hora: string) {
  return new Date(
    `${somarDias(dia, deltaDias)}T${hora}:00-03:00`,
  ).toISOString();
}

/** Dia útil a partir de hoje (os exemplos não caem em fim de semana). */
function diaUtil(deltaDias: number) {
  let data = somarDias(dia, deltaDias);
  while ([0, 6].includes(new Date(`${data}T12:00:00Z`).getUTCDay())) {
    data = somarDias(data, 1);
  }
  return data;
}

function unidade(id: string) {
  const u = unidades.find((item) => item.id === id)!;
  return {
    unidade: {
      nome: u.nome,
      endereco: [u.endereco, u.bairro, u.localidade].filter(Boolean).join(', '),
    },
    canalOficial: { tipo: 'telefone' as const, valor: u.telefone ?? '' },
  };
}

const vazio = {
  resposta: null,
  consulta: null,
  justificativaRecusa: null,
  redirecionamento: null,
};

/** Resumo SHA-256 de "PROTOCOLO:DIGITOS" de cada pedido (fica no servidor). */
const verificadores: Record<string, string> = {
  'TAC-2026-000101':
    '8eb2428063a389b1c654e95fdee1f9bb4aa1631824820e877f63b037644c0e17',
  'TAC-2026-000102':
    '6e785859e8f256721093f35169111f8f9cb247365b781b55330c1b7071f329d2',
  'TAC-2026-000103':
    '6d2bb3672f33526303f0f7209e49e48ee99a3510f91a37397bc1731aa413ab7d',
  'TAC-2026-000104':
    '6965196ccbf6c4c636765b8abf32f3178945c8b4f96bc99f4186f5b2c9816df6',
  'TAC-2026-000105':
    '032c1f0bc34e8b60e43ea70863aee98c524846e451d1f715dd8b2db5932a1e1f',
  'TAC-2026-000106':
    '021c8c9c246dac32115906c6e6611c201adad19213824e0874ad99e447f5d6d3',
  'TAC-2026-000107':
    '75667570723fcd50511592f9d31e54538a73b9df24d68d39a164db84d6de4402',
};

const pedidos: PedidoAcompanhamento[] = [
  {
    protocolo: 'TAC-2026-000101',
    situacao: 'em-analise',
    enviadoEm: momento(-1, '09:12'),
    atualizadoEm: momento(0, '08:05'),
    prazoResposta: momento(2, '17:00'),
    ...unidade('u1'),
    especialidade: 'Clínica geral',
    preferencia: { data: diaUtil(5), turno: 'manha' },
    retorno: { canal: 'whatsapp', contatoMascarado: '(••) •••••-1111' },
    ...vazio,
    historico: [
      { situacao: 'enviado', em: momento(-1, '09:12') },
      { situacao: 'em-analise', em: momento(0, '08:05') },
    ],
  },
  {
    protocolo: 'TAC-2026-000102',
    situacao: 'confirmado',
    enviadoEm: momento(-3, '14:30'),
    atualizadoEm: momento(-1, '10:20'),
    prazoResposta: momento(-1, '17:00'),
    ...unidade('u3'),
    especialidade: 'Odontologia',
    preferencia: { data: null, turno: 'tarde' },
    retorno: { canal: 'sms', contatoMascarado: '(••) •••••-2222' },
    ...vazio,
    resposta: {
      texto:
        'Seu atendimento está confirmado. Chegue 15 minutos antes e leve documento com foto e o Cartão do SUS, se tiver.',
      em: momento(-1, '10:20'),
    },
    consulta: {
      data: diaUtil(4),
      horario: '14:00',
      local: 'Centro de Saúde Vale Verde — sala de odontologia',
    },
    historico: [
      { situacao: 'enviado', em: momento(-3, '14:30') },
      { situacao: 'em-analise', em: momento(-2, '08:40') },
      { situacao: 'confirmado', em: momento(-1, '10:20') },
    ],
  },
  {
    protocolo: 'TAC-2026-000103',
    situacao: 'recusado',
    enviadoEm: momento(-4, '07:50'),
    atualizadoEm: momento(-2, '11:00'),
    prazoResposta: momento(-2, '17:00'),
    ...unidade('u2'),
    especialidade: null,
    preferencia: { data: diaUtil(-1), turno: 'manha' },
    retorno: { canal: 'ligacao', contatoMascarado: '(••) •••••-3333' },
    ...vazio,
    resposta: {
      texto: 'Não temos horário disponível na data que você pediu.',
      em: momento(-2, '11:00'),
    },
    justificativaRecusa:
      'A equipe estará em atendimento volante na data escolhida. Faça um novo pedido para outra data ou ligue para a unidade.',
    historico: [
      { situacao: 'enviado', em: momento(-4, '07:50') },
      { situacao: 'em-analise', em: momento(-3, '09:00') },
      { situacao: 'recusado', em: momento(-2, '11:00') },
    ],
  },
  {
    protocolo: 'TAC-2026-000104',
    situacao: 'redirecionado',
    enviadoEm: momento(-2, '16:10'),
    atualizadoEm: momento(-1, '09:30'),
    prazoResposta: momento(0, '17:00'),
    ...unidade('u1'),
    especialidade: 'Enfermagem',
    preferencia: { data: diaUtil(3), turno: null },
    retorno: { canal: 'whatsapp', contatoMascarado: '(••) •••••-4444' },
    ...vazio,
    resposta: {
      texto:
        'Este atendimento é marcado direto na recepção, por ordem de chegada.',
      em: momento(-1, '09:30'),
    },
    redirecionamento: {
      tipo: 'presencial',
      valor: 'Recepção da Unidade de Saúde Jardim do Sol',
      orientacao:
        'Vá de segunda a sexta, das 7h30 às 11h, com documento com foto.',
    },
    historico: [
      { situacao: 'enviado', em: momento(-2, '16:10') },
      { situacao: 'redirecionado', em: momento(-1, '09:30') },
    ],
  },
  {
    protocolo: 'TAC-2026-000105',
    situacao: 'expirado',
    enviadoEm: momento(-6, '10:00'),
    atualizadoEm: momento(-3, '17:00'),
    prazoResposta: momento(-3, '17:00'),
    ...unidade('u2'),
    especialidade: 'Clínica geral',
    preferencia: { data: null, turno: 'manha' },
    retorno: { canal: 'sms', contatoMascarado: '(••) •••••-5555' },
    ...vazio,
    historico: [
      { situacao: 'enviado', em: momento(-6, '10:00') },
      { situacao: 'expirado', em: momento(-3, '17:00') },
    ],
  },
  {
    protocolo: 'TAC-2026-000106',
    situacao: 'enviado',
    enviadoEm: momento(0, '07:40'),
    atualizadoEm: momento(0, '07:40'),
    prazoResposta: momento(2, '17:00'),
    ...unidade('u3'),
    especialidade: null,
    preferencia: { data: diaUtil(6), turno: 'tarde' },
    retorno: { canal: 'whatsapp', contatoMascarado: '(••) •••••-6666' },
    ...vazio,
    historico: [{ situacao: 'enviado', em: momento(0, '07:40') }],
  },
  {
    protocolo: 'TAC-2026-000107',
    situacao: 'cancelado',
    enviadoEm: momento(-5, '13:15'),
    atualizadoEm: momento(-4, '08:00'),
    prazoResposta: momento(-3, '17:00'),
    ...unidade('u1'),
    especialidade: 'Odontologia',
    preferencia: { data: diaUtil(-2), turno: 'manha' },
    retorno: { canal: 'ligacao', contatoMascarado: '(••) •••••-7777' },
    ...vazio,
    resposta: {
      texto: 'Pedido cancelado a pedido do cidadão.',
      em: momento(-4, '08:00'),
    },
    historico: [
      { situacao: 'enviado', em: momento(-5, '13:15') },
      { situacao: 'cancelado', em: momento(-4, '08:00') },
    ],
  },
];

/** Simula POST /api/pedidos/consulta { protocolo, digitos }. */
export const consultarPedido: ConsultarPedido = async ({
  protocolo,
  digitos,
}) => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const chave = await resumoSha256(
    `${normalizarProtocolo(protocolo)}:${digitos.trim()}`,
  );
  const pedido = pedidos.find((p) => verificadores[p.protocolo] === chave);
  // Mesma resposta para protocolo inexistente e dígitos errados: assim
  // ninguém descobre quais protocolos existem.
  return pedido
    ? { estado: 'encontrado', pedido }
    : { estado: 'nao-encontrado' };
};
