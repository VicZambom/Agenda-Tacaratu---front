/**
 * Tipos de usuários, perfis e permissões do painel administrativo.
 * Base: RF-003 (perfis), RF-063 (cadastro e permissões por módulo),
 * RNF-SEG-04 (menor privilégio e separação elaboração / revisão / aprovação)
 * e RNF-SEG-10 (dois fatores para perfis de aprovação e administração).
 */

/**
 * Perfis com acesso ao painel (RF-003 e Tabela 6 da especificação).
 * O "público geral" não tem conta no painel: navega sem login (RF-002).
 */
export type PerfilUsuario =
  'editor' | 'revisor' | 'aprovador' | 'administrador';

/** Módulos do painel que recebem permissões (RF-063). */
export type ModuloSistema =
  | 'conteudos'
  | 'campanhas'
  | 'agenda'
  | 'diretorio'
  | 'pedidos'
  | 'mensagens'
  | 'relatorios'
  | 'usuarios'
  | 'auditoria'
  | 'configuracoes';

/** Ações que podem ser liberadas em cada módulo. */
export type AcaoPermissao =
  'visualizar' | 'editar' | 'revisar' | 'aprovar' | 'gerenciar';

/** Mapa de permissões: módulo → ações liberadas. Ausente = sem acesso. */
export type PermissoesUsuario = Partial<Record<ModuloSistema, AcaoPermissao[]>>;

/** Situação do acesso exibida na tela T-21. */
export type SituacaoAcesso = 'ativo' | 'pendente' | 'bloqueado' | 'inativo';

/** Usuário do painel como é exibido e editado na gestão de usuários. */
export interface Usuario {
  id: string;
  nome: string;
  /** E-mail corporativo (Tabela 30: dado institucional). */
  email: string;
  perfil: PerfilUsuario;
  /** Unidade de lotação; ausente = Secretaria (todas as unidades). */
  unidadeId?: string;
  permissoes: PermissoesUsuario;
  situacao: SituacaoAcesso;
  doisFatoresAtivo: boolean;
  /** Data e hora ISO do último acesso; ausente se nunca entrou. */
  ultimoAcesso?: string;
  /** Data e hora ISO até quando o acesso está bloqueado por tentativas. */
  bloqueadoAte?: string;
  sessoesAtivas: number;
  criadoEm: string;
  atualizadoEm: string;
}

/** Dados enviados ao criar ou editar um usuário. */
export interface DadosUsuario {
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  unidadeId?: string;
  permissoes: PermissoesUsuario;
}

/** Filtros da listagem de usuários. */
export interface FiltrosUsuarios {
  busca?: string;
  perfil?: PerfilUsuario;
  situacao?: SituacaoAcesso;
  pagina: number;
  porPagina: number;
}

/** Resposta paginada genérica, no formato que a API deve devolver. */
export interface Paginado<T> {
  itens: T[];
  total: number;
  pagina: number;
  porPagina: number;
}
