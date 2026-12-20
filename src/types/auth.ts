import type { PerfilUsuario, PermissoesUsuario } from './usuarios';

/**
 * Tipos da autenticação do painel (tela T-13).
 * Base: RF-004 (e-mail e senha, recuperação e alteração de credencial),
 * RNF-SEG-03 (expiração por inatividade, encerramento remoto e bloqueio)
 * e RNF-SEG-10 (senha forte e dois fatores para perfis sensíveis).
 */

/** Dados do usuário mantidos na sessão do navegador (sem senha nem token). */
export interface UsuarioSessao {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  unidadeId?: string;
  permissoes: PermissoesUsuario;
  /** Verdadeiro quando o usuário precisa trocar a senha antes de continuar. */
  exigeTrocaSenha: boolean;
}

/** Sessão ativa no navegador. */
export interface Sessao {
  usuario: UsuarioSessao;
  /** Identificador da sessão, usado para validar encerramento remoto. */
  sessaoId: string;
  iniciadaEm: string;
}

/** Resultado da primeira etapa do login. */
export type ResultadoLogin =
  | { tipo: 'sucesso'; sessao: Sessao }
  | { tipo: 'segundo-fator'; desafioId: string; emailMascarado: string };

/** Códigos de erro devolvidos pelo serviço de autenticação. */
export type CodigoErroAuth =
  | 'credenciais-invalidas'
  | 'conta-bloqueada'
  | 'conta-inativa'
  | 'codigo-invalido'
  | 'desafio-expirado'
  | 'token-invalido'
  | 'senha-atual-incorreta'
  | 'senha-fraca'
  | 'falha-rede';

/** Motivos que levam o usuário de volta à tela de login com um aviso. */
export type MotivoSaida =
  'inatividade' | 'sessao-encerrada' | 'saiu' | 'senha-alterada';
