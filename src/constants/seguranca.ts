/**
 * Parâmetros de segurança da sessão (RNF-SEG-03).
 * Valores provisórios: devem ser confirmados com a equipe de TI da SMS e
 * repetidos no back-end, que é quem realmente aplica as regras.
 */

/** Tempo sem interação até a sessão expirar. */
export const TEMPO_INATIVIDADE_MS = 15 * 60 * 1000;

/** Quanto tempo antes da expiração o aviso "Você ainda está aí?" aparece. */
export const AVISO_ANTES_DE_EXPIRAR_MS = 2 * 60 * 1000;

/** Tentativas de senha erradas antes do bloqueio temporário. */
export const MAXIMO_TENTATIVAS_LOGIN = 5;

/** Duração do bloqueio temporário após exceder as tentativas. */
export const TEMPO_BLOQUEIO_MS = 15 * 60 * 1000;

/** Intervalo para conferir se a sessão foi encerrada remotamente. */
export const INTERVALO_VALIDACAO_SESSAO_MS = 60 * 1000;

/** Chave da sessão no sessionStorage (some ao fechar o navegador). */
export const CHAVE_SESSAO = 'agenda-tacaratu:sessao:v1';
