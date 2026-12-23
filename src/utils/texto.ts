/** Remove acentos e deixa minúsculo para facilitar buscas digitadas. */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** "maria.souza@exemplo.gov.br" → "ma•••••@exemplo.gov.br". */
export function mascararEmail(email: string): string {
  const [usuario, dominio] = email.split('@');
  if (!dominio) return email;
  const visivel = usuario.slice(0, 2);
  return `${visivel}${'•'.repeat(Math.max(3, usuario.length - 2))}@${dominio}`;
}

/** Validação simples de formato; a validação definitiva é sempre do servidor. */
export function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/** Iniciais para o avatar: "Maria de Souza" → "MS". */
export function iniciais(nome: string): string {
  const partes = nome
    .split(/\s+/)
    .filter((p) => p.length > 2 || /^[A-ZÀ-Ú]/.test(p));
  const primeira = partes[0]?.[0] ?? '';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return `${primeira}${ultima}`.toUpperCase();
}

/** Plural simples em português: plural(2, 'vaga', 'vagas') → "2 vagas". */
export function plural(qtd: number, singular: string, pluralTexto: string) {
  return `${qtd} ${qtd === 1 ? singular : pluralTexto}`;
}
