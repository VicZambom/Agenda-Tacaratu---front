/**
 * Tipos de domínio do sistema de agendamento de saúde pública de Tacaratu.
 * Centralizar as interfaces aqui ajuda toda a equipe a usar os mesmos nomes
 * e formatos de dados entre telas, componentes e futuras chamadas de API.
 */

/** Situações possíveis para um agendamento de consulta. */
export type StatusAgendamento = 'pendente' | 'confirmado' | 'cancelado';

/** Classificação territorial simplificada usada nos filtros da página inicial. */
export type AreaUnidade = 'urbana' | 'distrito' | 'rural';

/** Formas previstas de entrada/cadastro para agendar atendimento pelo site. */
export type MetodoAcesso = 'email' | 'govbr';

/** Representa um horário de atendimento oferecido por uma UBS. */
export interface HorarioDisponivel {
  id: string;
  data: string;
  hora: string;
  especialidade: string;
  disponivel: boolean;
  atendimentoCampanha?: boolean;
}

/** Representa uma Unidade Básica de Saúde (UBS) do município. */
export interface UnidadeSaude {
  id: string;
  nome: string;
  nomeLocal: string;
  area: AreaUnidade;
  regiaoLabel: string;
  endereco: string;
  atendeCampanha: boolean;
  horarios: HorarioDisponivel[];
}

/** Representa o agendamento feito por uma pessoa paciente. */
export interface Agendamento {
  id: string;
  unidadeId: string;
  horarioId: string;
  nomePaciente: string;
  status: StatusAgendamento;
}

/** Conteúdo estruturado da campanha mensal exibida na tela inicial. */
export interface CampanhaMensal {
  overline: string;
  titulo: string;
  subtitulo: string;
  tituloServicos: string;
  servicos: string[];
  observacaoCuidado: string;
}
