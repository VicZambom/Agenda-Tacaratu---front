/** Regras do acompanhamento de pedidos (RF-093 / RF-096). */

/** Protocolo no formato TAC-AAAA-NNNNNN; aceita minúsculas e espaços. */
export function normalizarProtocolo(valor: string): string {
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function protocoloValido(valor: string): boolean {
  return /^TAC\d{4}\d{6}$/.test(normalizarProtocolo(valor));
}

/** Exibe o protocolo sempre igual: TAC-2026-000123. */
export function formatarProtocolo(valor: string): string {
  const n = normalizarProtocolo(valor);
  return protocoloValido(n)
    ? `${n.slice(0, 3)}-${n.slice(3, 7)}-${n.slice(7)}`
    : valor;
}

export function digitosValidos(valor: string): boolean {
  return /^\d{4}$/.test(valor.trim());
}

/**
 * Tempo até o prazo de resposta, em linguagem simples.
 * Ex.: "faltam 2 dias", "falta 1 hora", "vence em menos de 1 hora".
 */
export function tempoAtePrazo(prazoIso: string, agora = new Date()): string {
  const minutos = Math.floor((Date.parse(prazoIso) - agora.getTime()) / 60000);
  if (Number.isNaN(minutos)) return '';
  if (minutos < 0) return 'prazo vencido';
  if (minutos < 60) return 'vence em menos de 1 hora';
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return horas === 1 ? 'falta 1 hora' : `faltam ${horas} horas`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? 'falta 1 dia' : `faltam ${dias} dias`;
}

/** SHA-256 em hexadecimal (para o mock não guardar os dígitos em texto). */
export async function resumoSha256(texto: string): Promise<string> {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(texto),
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}
