import type { TipoCanal } from '../types/canais';

/** Só aceita endereços https (links oficiais e redes sociais). */
export function urlSegura(valor: string): boolean {
  try {
    return new URL(valor.trim()).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Telefone com DDD (10 ou 11 dígitos). */
export function telefoneValido(valor: string): boolean {
  return /^\d{10,11}$/.test(valor.replace(/\D/g, ''));
}

/** Número curto de utilidade pública, como 136 (Disque Saúde) ou 192. */
function numeroCurto(valor: string): boolean {
  return /^\d{3,4}$/.test(valor.trim());
}

/**
 * Link que abre o canal: liga, abre o WhatsApp, o e-mail ou o site.
 * Atendimento presencial não tem link.
 */
export function linkDoCanal(tipo: TipoCanal, valor: string) {
  const digitos = valor.replace(/\D/g, '');
  switch (tipo) {
    case 'telefone':
      if (numeroCurto(valor)) return `tel:${digitos}`;
      return telefoneValido(valor) ? `tel:+55${digitos}` : undefined;
    case 'whatsapp':
      return telefoneValido(valor) ? `https://wa.me/55${digitos}` : undefined;
    case 'email':
      return `mailto:${valor.trim()}`;
    case 'portal':
    case 'rede-social':
      return urlSegura(valor) ? valor.trim() : undefined;
    default:
      return undefined;
  }
}

/** Mensagem de erro do valor do canal, ou undefined quando está certo. */
export function erroDoCanal(tipo: TipoCanal, valor: string) {
  const texto = valor.trim();
  if (!texto) return 'Preencha o contato deste canal.';
  if (tipo === 'telefone' && !telefoneValido(texto) && !numeroCurto(texto))
    return 'Digite o número com DDD, como (87) 0000-0000.';
  if (tipo === 'whatsapp' && !telefoneValido(texto))
    return 'Digite o número com DDD, como (87) 90000-0000.';
  if ((tipo === 'portal' || tipo === 'rede-social') && !urlSegura(texto))
    return 'Digite o endereço completo, começando com https://.';
  if (tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(texto))
    return 'Digite um e-mail válido, como nome@exemplo.gov.br.';
  return undefined;
}
