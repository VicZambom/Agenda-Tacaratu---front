import { especialidades } from '../dev/especialidades';
import { lancamentosExemplo } from '../dev/agenda';
import {
  dataValida,
  hoje,
  modalidades,
  nome,
  type Canal,
  type Opcao,
} from '../pages/Agenda/consulta';
import type {
  DadosLancamento,
  FiltrosAgendaAdmin,
  LancamentoAdmin,
  RegistroAlteracao,
  SituacaoLancamento,
  TipoCanalAgendamento,
} from '../types/agendaAdmin';
import { telefoneValido, urlSegura } from '../utils/canais';
import { dataCurta } from '../utils/diretorio';
import { normalizarTexto } from '../utils/texto';
import { lerDiretorioSalvo } from './diretorioService';
import { ErroServico } from './erros';
import { gerarId, simularLatencia } from './mock/latencia';

/**
 * Gestão da agenda no painel (T-19 — RF-016 / RF-058 / RF-014 / RF-015).
 *
 * Endpoints sugeridos para a API real:
 *   GET  /api/agenda/lancamentos?busca=&unidade=&situacao=&de=&ate=
 *   GET  /api/agenda/lancamentos/:id
 *   POST /api/agenda/lancamentos                (permissão agenda:editar)
 *   PUT  /api/agenda/lancamentos/:id            (permissão agenda:editar)
 *   POST /api/agenda/lancamentos/:id/cancelar   { motivo }
 *   POST /api/agenda/lancamentos/:id/reagendar  { data, inicio, motivo }
 * O servidor grava o histórico de alterações e a auditoria (RF-016 / RF-065).
 * A agenda pública (GET /api/agenda) não deve expor o histórico interno.
 *
 * Enquanto a API não existe, os dados ficam no localStorage do navegador.
 * São só lançamentos de exemplo (nada de senha ou dado pessoal).
 */

const CHAVE = 'agenda-tacaratu:mock-agenda:v1';
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const SITUACOES_VALIDAS: SituacaoLancamento[] = [
  'disponivel',
  'esgotado',
  'cancelado',
  'encerrado',
];

export type ErrosLancamento = Record<string, string>;

function erroServico(codigo: string, mensagem: string, erros?: object) {
  return new ErroServico(
    codigo,
    mensagem,
    erros ? { erros: erros as ErrosLancamento } : undefined,
  );
}

function agoraIso() {
  return new Date().toISOString();
}

function registro(
  acao: RegistroAlteracao['acao'],
  por: string,
  detalhe?: string,
  em = agoraIso(),
): RegistroAlteracao {
  return { id: gerarId('alt'), acao, em, por, detalhe };
}

function agendaInicial(): LancamentoAdmin[] {
  return lancamentosExemplo.map((l) => ({
    ...l,
    situacao: SITUACOES_VALIDAS.includes(l.situacao as SituacaoLancamento)
      ? (l.situacao as SituacaoLancamento)
      : 'disponivel',
    historico: [
      registro(
        'criado',
        'Equipe da Secretaria de Saúde',
        undefined,
        l.atualizadoEm ?? agoraIso(),
      ),
    ],
  }));
}

/** Lê a agenda salva; se não houver ou estiver corrompida, usa a de exemplo. */
export function lerAgendaSalva(): LancamentoAdmin[] {
  try {
    const bruto = localStorage.getItem(CHAVE);
    const salvo: unknown = bruto ? JSON.parse(bruto) : null;
    if (
      Array.isArray(salvo) &&
      salvo.every(
        (l: Partial<LancamentoAdmin>) =>
          typeof l.id === 'string' &&
          typeof l.data === 'string' &&
          typeof l.inicio === 'string' &&
          SITUACOES_VALIDAS.includes(l.situacao as SituacaoLancamento) &&
          Array.isArray(l.historico),
      )
    ) {
      return salvo as LancamentoAdmin[];
    }
  } catch {
    // Dado corrompido: volta à agenda de exemplo.
  }
  return agendaInicial();
}

function gravar(lancamentos: LancamentoAdmin[]) {
  localStorage.setItem(CHAVE, JSON.stringify(lancamentos));
}

function ordenar(lancamentos: LancamentoAdmin[]) {
  return [...lancamentos].sort(
    (a, b) =>
      a.data.localeCompare(b.data) ||
      a.inicio.localeCompare(b.inicio) ||
      a.servico.localeCompare(b.servico, 'pt-BR'),
  );
}

/* ---------- Canal de agendamento (RF-015) ---------- */

function canalParaSalvar(dados: DadosLancamento): Canal {
  const valor = dados.canalValor.trim();
  return {
    tipo: dados.canalTipo,
    // A Agenda pública só abre WhatsApp no formato https://wa.me/55...
    valor:
      dados.canalTipo === 'whatsapp'
        ? `https://wa.me/55${valor.replace(/\D/g, '')}`
        : valor,
    validadoSMS: dados.canalValidado,
  };
}

/** Converte o canal salvo de volta para o campo do formulário. */
export function valorDoCanalNoFormulario(canal?: Canal | null): string {
  if (!canal) return '';
  if (canal.tipo === 'whatsapp') {
    const digitos = canal.valor.replace(/\D/g, '').replace(/^55/, '');
    return digitos;
  }
  return canal.valor;
}

function erroDoCanal(tipo: TipoCanalAgendamento, valor: string) {
  const texto = valor.trim();
  if (!texto) return 'Preencha o canal de agendamento.';
  if ((tipo === 'telefone' || tipo === 'whatsapp') && !telefoneValido(texto))
    return 'Digite o número com DDD, como (87) 0000-0000.';
  if (tipo === 'portal' && !urlSegura(texto))
    return 'Digite o endereço completo, começando com https://.';
  return undefined;
}

/* ---------- Validação ---------- */

interface ContextoValidacao {
  idAtual?: string;
  dataOriginal?: string;
}

/** Regras usadas pela tela e pelo serviço; as chaves são os ids dos campos. */
export function validarLancamento(
  dados: DadosLancamento,
  contexto: ContextoValidacao = {},
  agenda = lerAgendaSalva(),
): ErrosLancamento {
  const erros: ErrosLancamento = {};
  const unidades = lerDiretorioSalvo();

  if (!unidades.some((u) => u.id === dados.unidadeId))
    erros['lc-unidade'] = 'Escolha a unidade de saúde.';
  if (!nome(especialidades, dados.especialidadeId))
    erros['lc-especialidade'] = 'Escolha a especialidade.';
  if (!dados.servico.trim()) erros['lc-servico'] = 'Escolha o serviço.';
  if (!dataValida(dados.data)) {
    erros['lc-data'] = 'Informe a data do atendimento.';
  } else if (dados.data < hoje() && dados.data !== contexto.dataOriginal) {
    erros['lc-data'] = 'A data não pode estar no passado.';
  }
  if (!HORA.test(dados.inicio))
    erros['lc-inicio'] = 'Informe o horário de início, como 08:00.';
  if (!nome(modalidades, dados.modalidade))
    erros['lc-modalidade'] = 'Escolha onde será o atendimento.';
  if (dados.local.trim().length < 5)
    erros['lc-local'] = 'Informe o local do atendimento.';
  if (dados.capacidade.trim() && !/^\d{1,4}$/.test(dados.capacidade.trim()))
    erros['lc-capacidade'] =
      'Use só números, como 20. Deixe vazio se não souber.';
  const erroCanal = erroDoCanal(dados.canalTipo, dados.canalValor);
  if (erroCanal) erros['lc-canal-valor'] = erroCanal;

  if (!erros['lc-data'] && !erros['lc-inicio'] && !erros['lc-servico']) {
    const repetido = agenda.some(
      (l) =>
        l.id !== contexto.idAtual &&
        l.situacao !== 'cancelado' &&
        l.unidadeId === dados.unidadeId &&
        l.data === dados.data &&
        l.inicio === dados.inicio &&
        normalizarTexto(l.servico) === normalizarTexto(dados.servico),
    );
    if (repetido)
      erros['lc-inicio'] =
        'Já existe este serviço nesta unidade, nesta data e neste horário.';
  }
  return erros;
}

/* ---------- Conversões ---------- */

function paraLancamento(
  dados: DadosLancamento,
  base: Pick<LancamentoAdmin, 'id' | 'historico'> & Partial<LancamentoAdmin>,
): LancamentoAdmin {
  return {
    ...base,
    unidadeId: dados.unidadeId,
    especialidadeId: dados.especialidadeId,
    servico: dados.servico.trim(),
    data: dados.data,
    inicio: dados.inicio,
    modalidade: dados.modalidade,
    local: dados.local.trim(),
    bairro: dados.bairro.trim() || null,
    capacidade: dados.capacidade.trim() ? Number(dados.capacidade) : null,
    situacao: dados.situacao,
    descricao: dados.descricao.trim() || null,
    publico: dados.publico.trim() || null,
    documentos: dados.documentos.map((d) => d.trim()).filter(Boolean),
    canal: canalParaSalvar(dados),
    atualizadoEm: agoraIso(),
  };
}

/** Lista, em linguagem simples, o que mudou entre duas versões. */
function resumoDasMudancas(
  antes: LancamentoAdmin,
  depois: LancamentoAdmin,
  unidades: Opcao[],
): string | undefined {
  const situacao = (s: string) =>
    ({
      disponivel: 'vagas disponíveis',
      esgotado: 'vagas esgotadas',
      encerrado: 'encerrado',
      cancelado: 'cancelado',
    })[s] ?? s;
  const campos: [string, string, string][] = [
    ['Serviço', antes.servico, depois.servico],
    [
      'Unidade',
      nome(unidades, antes.unidadeId) ?? antes.unidadeId,
      nome(unidades, depois.unidadeId) ?? depois.unidadeId,
    ],
    ['Data', dataCurta(antes.data), dataCurta(depois.data)],
    ['Horário', antes.inicio, depois.inicio],
    ['Local', antes.local, depois.local],
    ['Situação', situacao(antes.situacao), situacao(depois.situacao)],
    [
      'Vagas',
      antes.capacidade == null
        ? 'sem limite informado'
        : String(antes.capacidade),
      depois.capacidade == null
        ? 'sem limite informado'
        : String(depois.capacidade),
    ],
  ];
  const mudou = campos
    .filter(([, a, b]) => a !== b)
    .map(([rotulo, a, b]) => `${rotulo}: ${a} → ${b}`);
  if (mudou.length > 0) return mudou.join('; ');
  return 'Descrição, público, documentos ou canal de agendamento.';
}

/* ---------- Operações ---------- */

export async function listarLancamentos(
  filtros: FiltrosAgendaAdmin,
): Promise<LancamentoAdmin[]> {
  await simularLatencia(300);
  const termo = normalizarTexto(filtros.busca);
  return ordenar(lerAgendaSalva()).filter(
    (l) =>
      (!filtros.unidadeId || l.unidadeId === filtros.unidadeId) &&
      (!filtros.situacao || l.situacao === filtros.situacao) &&
      (!filtros.de || l.data >= filtros.de) &&
      (!filtros.ate || l.data <= filtros.ate) &&
      (!termo ||
        normalizarTexto(
          [l.servico, l.local, l.bairro ?? ''].join(' '),
        ).includes(termo)),
  );
}

export async function buscarLancamento(
  id: string,
): Promise<LancamentoAdmin | null> {
  await simularLatencia(250);
  return lerAgendaSalva().find((l) => l.id === id) ?? null;
}

export async function listarEspecialidades(): Promise<Opcao[]> {
  await simularLatencia(150);
  return especialidades;
}

/** Cria (id nulo) ou atualiza o lançamento, registrando no histórico. */
export async function salvarLancamento(
  id: string | null,
  dados: DadosLancamento,
  responsavel: string,
): Promise<LancamentoAdmin> {
  await simularLatencia();
  const agenda = lerAgendaSalva();
  const atual = id ? agenda.find((l) => l.id === id) : undefined;
  if (id && !atual)
    throw erroServico('nao-encontrado', 'Este lançamento não existe mais.');
  if (atual?.situacao === 'cancelado')
    throw erroServico(
      'acao-nao-permitida',
      'Lançamento cancelado não pode ser editado.',
    );

  const erros = validarLancamento(
    dados,
    { idAtual: id ?? undefined, dataOriginal: atual?.data },
    agenda,
  );
  if (Object.keys(erros).length > 0)
    throw erroServico('dados-invalidos', 'Revise os campos destacados.', erros);

  if (!atual) {
    const novo = paraLancamento(dados, {
      id: gerarId('lanc'),
      historico: [registro('criado', responsavel)],
    });
    gravar([...agenda, novo]);
    return novo;
  }

  const editado = paraLancamento(dados, {
    ...atual,
    historico: atual.historico,
  });
  const unidades = lerDiretorioSalvo();
  editado.historico = [
    ...atual.historico,
    registro(
      'editado',
      responsavel,
      resumoDasMudancas(atual, editado, unidades),
    ),
  ];
  gravar(agenda.map((l) => (l.id === atual.id ? editado : l)));
  return editado;
}

export async function cancelarLancamento(
  id: string,
  motivo: string,
  responsavel: string,
): Promise<LancamentoAdmin> {
  await simularLatencia();
  const agenda = lerAgendaSalva();
  const atual = agenda.find((l) => l.id === id);
  if (!atual)
    throw erroServico('nao-encontrado', 'Este lançamento não existe mais.');
  if (atual.situacao === 'cancelado')
    throw erroServico(
      'acao-nao-permitida',
      'Este lançamento já foi cancelado.',
    );
  if (motivo.trim().length < 5)
    throw erroServico('dados-invalidos', 'Explique o motivo do cancelamento.', {
      'motivo-cancelamento': 'Explique o motivo do cancelamento.',
    });

  const cancelado: LancamentoAdmin = {
    ...atual,
    situacao: 'cancelado',
    motivoCancelamento: motivo.trim(),
    atualizadoEm: agoraIso(),
    historico: [
      ...atual.historico,
      registro('cancelado', responsavel, `Motivo: ${motivo.trim()}`),
    ],
  };
  gravar(agenda.map((l) => (l.id === id ? cancelado : l)));
  return cancelado;
}

export interface DadosReagendamento {
  data: string;
  inicio: string;
  motivo: string;
}

export async function reagendarLancamento(
  id: string,
  { data, inicio, motivo }: DadosReagendamento,
  responsavel: string,
): Promise<LancamentoAdmin> {
  await simularLatencia();
  const agenda = lerAgendaSalva();
  const atual = agenda.find((l) => l.id === id);
  if (!atual)
    throw erroServico('nao-encontrado', 'Este lançamento não existe mais.');
  if (atual.situacao === 'cancelado' || atual.situacao === 'encerrado')
    throw erroServico(
      'acao-nao-permitida',
      'Só é possível reagendar lançamentos com vagas disponíveis ou esgotadas.',
    );

  const erros: ErrosLancamento = {};
  if (!dataValida(data)) erros['reagendar-data'] = 'Informe a nova data.';
  else if (data < hoje())
    erros['reagendar-data'] = 'A nova data não pode estar no passado.';
  if (!HORA.test(inicio))
    erros['reagendar-inicio'] = 'Informe o novo horário, como 08:00.';
  if (!erros['reagendar-data'] && !erros['reagendar-inicio']) {
    if (data === atual.data && inicio === atual.inicio)
      erros['reagendar-data'] = 'Escolha uma data ou um horário diferente.';
    else if (
      agenda.some(
        (l) =>
          l.id !== id &&
          l.situacao !== 'cancelado' &&
          l.unidadeId === atual.unidadeId &&
          l.data === data &&
          l.inicio === inicio &&
          normalizarTexto(l.servico) === normalizarTexto(atual.servico),
      )
    )
      erros['reagendar-inicio'] =
        'Já existe este serviço nesta unidade, nesta data e neste horário.';
  }
  if (Object.keys(erros).length > 0)
    throw erroServico(
      'dados-invalidos',
      'Revise a nova data e o horário.',
      erros,
    );

  const detalhe = [
    `De ${dataCurta(atual.data)} às ${atual.inicio} para ${dataCurta(data)} às ${inicio}`,
    motivo.trim() && `Motivo: ${motivo.trim()}`,
  ]
    .filter(Boolean)
    .join('. ');
  const reagendado: LancamentoAdmin = {
    ...atual,
    data,
    inicio,
    reagendadoDe: { data: atual.data, inicio: atual.inicio },
    atualizadoEm: agoraIso(),
    historico: [
      ...atual.historico,
      registro('reagendado', responsavel, detalhe),
    ],
  };
  gravar(agenda.map((l) => (l.id === id ? reagendado : l)));
  return reagendado;
}
