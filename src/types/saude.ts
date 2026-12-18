/**
 * Tipos de domínio do sistema de agendamento de saúde pública de Tacaratu.
 * Centralizar as interfaces aqui ajuda toda a equipe a usar os mesmos nomes
 * e formatos de dados entre telas, componentes e futuras chamadas de API.
 */

/** Situações possíveis para um agendamento de consulta. */
export type StatusAgendamento = 'pendente' | 'confirmado' | 'cancelado';

/** Representa um horário de atendimento oferecido por uma UBS. */
export interface HorarioDisponivel {
  id: string;
  data: string;
  hora: string;
  especialidade: string;
  disponivel: boolean;
}

/** Representa uma Unidade Básica de Saúde (UBS) do município. */
export interface UnidadeSaude {
  id: string;
  nome: string;
  localidade: string;
  endereco: string;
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
