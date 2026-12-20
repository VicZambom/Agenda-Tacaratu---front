/**
 * Funções de data da agenda.
 * Trabalhamos com datas "locais" no formato AAAA-MM-DD para evitar que o fuso
 * horário mude o dia exibido (problema comum com new Date('2026-12-20')).
 */

const LOCALE = 'pt-BR';

/** Converte um Date para AAAA-MM-DD usando o horário local. */
export function paraIsoData(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/** Converte AAAA-MM-DD para Date local (meio-dia, longe da virada de dia). */
export function deIsoData(iso: string): Date {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia, 12);
}

/** Confere se o texto é uma data AAAA-MM-DD válida. */
export function isoDataValida(
  valor: string | null | undefined,
): valor is string {
  if (!valor || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }
  return paraIsoData(deIsoData(valor)) === valor;
}

export function hojeIso(): string {
  return paraIsoData(new Date());
}

export function somarDias(iso: string, dias: number): string {
  const data = deIsoData(iso);
  data.setDate(data.getDate() + dias);
  return paraIsoData(data);
}

/** Segunda-feira da semana da data informada (semana de segunda a domingo). */
export function inicioDaSemana(iso: string): string {
  const data = deIsoData(iso);
  const diaSemana = data.getDay(); // 0 = domingo
  const deslocamento = diaSemana === 0 ? -6 : 1 - diaSemana;
  return somarDias(iso, deslocamento);
}

/** Lista de datas ISO entre início e fim, inclusive. */
export function intervaloDeDatas(inicio: string, fim: string): string[] {
  const datas: string[] = [];
  let atual = inicio;
  while (atual <= fim) {
    datas.push(atual);
    atual = somarDias(atual, 1);
  }
  return datas;
}

/** Ex.: "segunda-feira, 21 de dezembro". */
export function formatarDataLonga(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(deIsoData(iso));
}

/** Ex.: "21 de dez. de 2026". */
export function formatarDataMedia(iso: string): string {
  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(deIsoData(iso));
}

/** Ex.: "seg." e "21/12" para o cabeçalho do calendário semanal. */
export function formatarDiaCurto(iso: string) {
  const data = deIsoData(iso);
  return {
    diaSemana: new Intl.DateTimeFormat(LOCALE, { weekday: 'short' }).format(
      data,
    ),
    diaMes: new Intl.DateTimeFormat(LOCALE, {
      day: '2-digit',
      month: '2-digit',
    }).format(data),
  };
}

/** Ex.: "21 a 27 de dezembro de 2026". */
export function formatarPeriodo(inicio: string, fim: string): string {
  if (inicio === fim) {
    return formatarDataLonga(inicio);
  }
  const formatador = new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  return formatador.formatRange(deIsoData(inicio), deIsoData(fim));
}

/** Ex.: "20/12/2026 às 14:30". */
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

/** "08:00" → "8h", "13:30" → "13h30" — mais fácil de ler em voz alta. */
export function formatarHora(hora: string): string {
  const [h, m] = hora.split(':');
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`;
}

/** Turno do dia a partir da hora de início, usado para agrupar a visão diária. */
export function turnoDaHora(hora: string): 'Manhã' | 'Tarde' | 'Noite' {
  const h = Number(hora.split(':')[0]);
  if (h < 12) return 'Manhã';
  if (h < 18) return 'Tarde';
  return 'Noite';
}

/** Ex.: 125 segundos → "2:05". */
export function formatarContagem(segundos: number): string {
  const seguro = Math.max(0, Math.ceil(segundos));
  const min = Math.floor(seguro / 60);
  const seg = String(seguro % 60).padStart(2, '0');
  return `${min}:${seg}`;
}
