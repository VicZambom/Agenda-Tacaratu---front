/** Formatação de datas e tempos usada no painel da equipe. */

const LOCALE = 'pt-BR';

/** "20/12/2026 às 14:19" — último acesso, criação e alteração de cadastro. */
export function formatarDataHora(isoCompleto: string): string {
  const data = new Date(isoCompleto);
  const dia = new Intl.DateTimeFormat(LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(data);
  const hora = new Intl.DateTimeFormat(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(data);
  return `${dia} às ${hora}`;
}

/** "1:59" — contagem regressiva do aviso de inatividade. */
export function formatarContagem(segundos: number): string {
  const seguro = Math.max(0, Math.ceil(segundos));
  const min = Math.floor(seguro / 60);
  const seg = String(seguro % 60).padStart(2, '0');
  return `${min}:${seg}`;
}
