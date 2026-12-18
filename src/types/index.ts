/**
 * Ponto único de exportação dos tipos do projeto.
 * Assim, os arquivos podem importar direto de "../types".
 */
export type {
  ConfiguracaoAcessibilidade,
  ControlesAcessibilidade,
  EscalaFonte,
  ModoContraste,
  ModoDaltonismo,
} from './acessibilidade';
export type {
  Agendamento,
  AreaUnidade,
  CampanhaMensal,
  HorarioDisponivel,
  MetodoAcesso,
  StatusAgendamento,
  UnidadeSaude,
} from './saude';
