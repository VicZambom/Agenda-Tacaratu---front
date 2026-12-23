/**
 * Simula o tempo de resposta da rede para que os estados de carregamento
 * (skeleton, botões ocupados) apareçam durante o desenvolvimento.
 */
export function simularLatencia(ms = 450): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/** Gera um identificador aleatório simples para os dados fictícios. */
export function gerarId(prefixo: string): string {
  const aleatorio =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefixo}-${aleatorio}`;
}
