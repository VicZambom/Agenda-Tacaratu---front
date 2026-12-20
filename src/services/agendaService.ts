import type {
  CanalOficial,
  FiltrosAgenda,
  LancamentoAgenda,
  LancamentoComUnidade,
  OpcoesFiltroAgenda,
  SituacaoLancamento,
} from '../types';
import { hojeIso } from '../utils/datas';
import { normalizarTexto } from '../utils/texto';
import { lancamentosAgendaMock, unidadesAgendaMock } from './mock/agendaMock';
import { simularLatencia } from './mock/latencia';

/**
 * Serviço da Agenda de serviços (RF-012 a RF-019, RF-087).
 *
 * Hoje lê dados fictícios. Para ligar à API, troque o corpo de cada função por
 * chamadas HTTP mantendo as mesmas assinaturas, por exemplo:
 *   GET /api/agenda/lancamentos?dataInicio=...&dataFim=...&unidadeId=...
 *   GET /api/agenda/lancamentos/:id
 *   GET /api/agenda/filtros
 *   POST /api/metricas/encaminhamento-canal (sem dados pessoais)
 */

/**
 * "Encerrado" é calculado: se a data/hora já passou e o lançamento não foi
 * cancelado, ele é exibido como encerrado (RF-014).
 */
function situacaoEfetiva(lancamento: LancamentoAgenda): SituacaoLancamento {
  if (lancamento.situacao === 'cancelado') return 'cancelado';
  const hoje = hojeIso();
  if (lancamento.data < hoje) return 'encerrado';
  if (lancamento.data === hoje) {
    const agora = new Date();
    const [h, m] = lancamento.horaFim.split(':').map(Number);
    if (agora.getHours() * 60 + agora.getMinutes() > h * 60 + m) {
      return 'encerrado';
    }
  }
  return lancamento.situacao;
}

function comUnidade(lancamento: LancamentoAgenda): LancamentoComUnidade | null {
  const unidade = unidadesAgendaMock.find((u) => u.id === lancamento.unidadeId);
  if (!unidade) return null;
  return { ...lancamento, situacao: situacaoEfetiva(lancamento), unidade };
}

export async function listarOpcoesFiltro(): Promise<OpcoesFiltroAgenda> {
  await simularLatencia(200);
  const especialidades = [
    ...new Set(lancamentosAgendaMock.map((l) => l.especialidade)),
  ].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return { unidades: unidadesAgendaMock, especialidades };
}

export async function listarLancamentos(
  filtros: FiltrosAgenda,
): Promise<LancamentoComUnidade[]> {
  await simularLatencia();
  const termo = filtros.busca ? normalizarTexto(filtros.busca) : '';

  return lancamentosAgendaMock
    .filter((l) => l.data >= filtros.dataInicio && l.data <= filtros.dataFim)
    .filter((l) => !filtros.unidadeId || l.unidadeId === filtros.unidadeId)
    .filter(
      (l) =>
        !filtros.especialidade || l.especialidade === filtros.especialidade,
    )
    .filter((l) => !filtros.modalidade || l.modalidade === filtros.modalidade)
    .map(comUnidade)
    .filter((l): l is LancamentoComUnidade => l !== null)
    .filter((l) => !filtros.situacao || l.situacao === filtros.situacao)
    .filter(
      (l) =>
        !termo ||
        normalizarTexto(
          `${l.servico} ${l.especialidade} ${l.unidade.nome} ${l.unidade.bairro}`,
        ).includes(termo),
    )
    .sort(
      (a, b) =>
        a.data.localeCompare(b.data) ||
        a.horaInicio.localeCompare(b.horaInicio),
    );
}

export async function buscarLancamento(
  id: string,
): Promise<LancamentoComUnidade | null> {
  await simularLatencia(300);
  const lancamento = lancamentosAgendaMock.find((l) => l.id === id);
  return lancamento ? comUnidade(lancamento) : null;
}

/**
 * Registra, de forma agregada e sem identificar a pessoa, que o cidadão foi
 * encaminhado ao canal oficial (RF-015 / RF-087).
 */
export async function registrarEncaminhamentoCanal(
  lancamentoId: string,
  canal: CanalOficial['tipo'],
): Promise<void> {
  if (import.meta.env.DEV) {
    console.info('[métrica] encaminhamento ao canal oficial', {
      lancamentoId,
      canal,
    });
  }
}
