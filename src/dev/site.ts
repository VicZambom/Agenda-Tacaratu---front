import type { AgendaProps } from '../pages/Agenda/Agenda';
import type { Lancamento } from '../pages/Agenda/consulta';
import { lerAgendaSalva } from '../services/agendaAdminService';
import { lerConfiguracaoSalva } from '../services/configuracoesService';
import { lerDiretorioSalvo } from '../services/diretorioService';
import type { LeituraDiretorio } from '../types/diretorio';
import { especialidades } from './especialidades';
import { consultarPedido } from './pedidos';

/**
 * Dados do site público em desenvolvimento: o que a equipe salvou no painel
 * (agenda T-19, diretório T-20 e configurações T-24). Na produção, virão da
 * API (GET /agenda, GET /unidades e GET /configuracoes/institucional).
 */
const unidades = lerDiretorioSalvo().sort((a, b) =>
  a.nome.localeCompare(b.nome, 'pt-BR'),
);

const diretorio: LeituraDiretorio = { estado: 'pronto', unidades };

/** A agenda pública recebe só os campos públicos (sem o histórico interno). */
function lancamentosPublicos(): Lancamento[] {
  return lerAgendaSalva().map((l) => ({
    id: l.id,
    unidadeId: l.unidadeId,
    especialidadeId: l.especialidadeId,
    servico: l.servico,
    data: l.data,
    inicio: l.inicio,
    modalidade: l.modalidade,
    local: l.local,
    bairro: l.bairro,
    situacao: l.situacao,
    descricao: l.descricao,
    publico: l.publico,
    documentos: l.documentos,
    capacidade: l.capacidade,
    atualizadoEm: l.atualizadoEm,
    canal: l.canal,
  }));
}

const itens = lancamentosPublicos();

const agenda: AgendaProps = {
  catalogo: {
    unidades: unidades.map((u) => ({
      id: u.id,
      nome: u.nome,
      endereco: u.endereco,
      bairro: u.bairro || null,
      localidade: u.localidade,
      telefone: u.telefone || null,
    })),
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
    const atuais = lancamentosPublicos();
    return {
      estado: 'pronto',
      itens: id ? atuais.filter((i) => i.id === id) : atuais,
    };
  },
};

export const dados = {
  institucional: lerConfiguracaoSalva(),
  diretorio,
  agenda,
  // Pedidos fictícios (T-25); na produção, POST /api/pedidos/consulta.
  acompanhamento: { consultar: consultarPedido },
};
