/**
 * Erro padronizado devolvido pelos serviços.
 * Quando a API real entrar, o cliente HTTP deve converter as respostas de erro
 * para este formato — assim as telas não precisam mudar.
 */
export class ErroServico<C extends string = string> extends Error {
  readonly codigo: C;
  readonly detalhes?: Record<string, unknown>;

  constructor(codigo: C, mensagem: string, detalhes?: Record<string, unknown>) {
    super(mensagem);
    this.name = 'ErroServico';
    this.codigo = codigo;
    this.detalhes = detalhes;
  }
}

/** Extrai uma mensagem amigável de qualquer erro capturado. */
export function mensagemDoErro(erro: unknown, padrao: string): string {
  if (erro instanceof ErroServico) return erro.message;
  return padrao;
}
