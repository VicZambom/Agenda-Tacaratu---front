export interface Opcao {
  id: string;
  nome: string;
}
export interface Unidade extends Opcao {
  endereco: string;
  localidade: string;
  bairro?: string | null;
  telefone?: string | null;
}
export interface Canal {
  tipo: string;
  valor: string;
  validadoSMS: boolean;
}
export interface Lancamento {
  id: string;
  unidadeId: string;
  especialidadeId: string;
  servico: string;
  data: string;
  inicio: string;
  modalidade: string;
  local: string;
  bairro?: string | null;
  situacao: string;
  descricao?: string | null;
  publico?: string | null;
  documentos?: string[] | null;
  capacidade?: number | null;
  atualizadoEm?: string | null;
  canal?: Canal | null;
}
export interface Catalogo {
  unidades: Unidade[];
  especialidades: Opcao[];
  bairros?: Opcao[];
}
export type Falha =
  'negado' | 'proibido' | 'tempo' | 'invalido' | 'indisponivel' | 'removido';
export type Leitura =
  | { estado: 'pronto'; itens: Lancamento[]; copiaEm?: string }
  | { estado: 'carregando' | Falha };
export interface Consulta {
  data: string;
  unidade: string;
  especialidade: string;
  modalidade: string;
  bairro: string;
  modo: 'lista' | 'calendario';
  periodo: 'dia' | 'semana';
  pagina: number;
}
export const inicial: Consulta = {
  data: '',
  unidade: '',
  especialidade: '',
  modalidade: '',
  bairro: '',
  modo: 'lista',
  periodo: 'dia',
  pagina: 1,
};
export const modalidades = [
  { id: 'presencial', nome: 'Atendimento na unidade' },
  { id: 'volante', nome: 'Atendimento na comunidade' },
];
export const porPagina = 6;

const diaCivil = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  weekday: 'long',
});
const horaLocal = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Recife',
  dateStyle: 'short',
  timeStyle: 'short',
});

export function hoje(agora = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Recife',
  }).format(agora);
}
export function dataValida(data: string) {
  return (
    /^[1-9]\d{3}-\d{2}-\d{2}$/.test(data) &&
    Number.isFinite(Date.parse(data)) &&
    new Date(data).toISOString().slice(0, 10) === data
  );
}
export function dataLonga(data: string) {
  return diaCivil.format(new Date(data));
}
export function atualizacao(valor?: string | null) {
  return valor && Number.isFinite(Date.parse(valor))
    ? horaLocal.format(new Date(valor))
    : 'Não informada';
}
export function somarDias(data: string, delta: number) {
  const d = new Date(data);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().split('T')[0] ?? '';
}
export function intervalo(c: Consulta) {
  if (!c.data || !dataValida(c.data)) return [];
  if (c.periodo === 'dia') return [c.data];
  const inicio = -(new Date(c.data).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) =>
    somarDias(c.data, inicio + i),
  ).filter(dataValida);
}
export function nome(opcoes: Opcao[], id: string) {
  return opcoes.find((o) => o.id === id)?.nome;
}
export function lerConsulta(busca: string, cat: Catalogo): Consulta {
  const p = new URLSearchParams(busca);
  function opcao(chave: string, opcoes: Opcao[]) {
    const id = p.get(chave) ?? '';
    return nome(opcoes, id) ? id : '';
  }
  const pagina = Number(p.get('pagina'));
  const modo = p.get('modo') === 'calendario' ? 'calendario' : 'lista';
  const periodo = p.get('periodo') === 'semana' ? 'semana' : 'dia';
  const data =
    p.get('data') ||
    (modo === 'calendario' || periodo === 'semana' ? hoje() : '');
  return {
    unidade: opcao('unidade', cat.unidades),
    especialidade: opcao('especialidade', cat.especialidades),
    modalidade: opcao('modalidade', modalidades),
    bairro: opcao('bairro', cat.bairros ?? []),
    data: data && !dataValida(data) ? 'invalida' : data,
    periodo,
    modo,
    pagina: Number.isSafeInteger(pagina) && pagina > 0 ? pagina : 1,
  };
}
export function caminho(c: Consulta, id?: string) {
  const params = new URLSearchParams();
  for (const chave of Object.keys(inicial) as (keyof Consulta)[]) {
    if (c[chave] !== inicial[chave] && c[chave] !== 'invalida')
      params.set(chave, String(c[chave]));
  }
  return (
    '/agenda' +
    (id ? '/' + encodeURIComponent(id) : '') +
    (params.size ? '?' + params.toString() : '')
  );
}
export function filtrar(itens: Lancamento[], c: Consulta) {
  const dias = intervalo(c);
  return itens
    .filter(
      (i) =>
        (!c.data || dias.includes(i.data)) &&
        (!c.unidade || c.unidade === i.unidadeId) &&
        (!c.especialidade || c.especialidade === i.especialidadeId) &&
        (!c.modalidade || c.modalidade === i.modalidade) &&
        (!c.bairro || c.bairro === i.bairro),
    )
    .sort(
      (a, b) =>
        a.data.localeCompare(b.data) ||
        a.inicio.localeCompare(b.inicio) ||
        a.id.localeCompare(b.id),
    );
}
export function leituraValida(itens: Lancamento[]) {
  return (
    Array.isArray(itens) &&
    itens.every(
      (i) =>
        i &&
        [i.id, i.servico, i.local, i.unidadeId, i.especialidadeId].every(
          (v) => typeof v === 'string' && v.trim(),
        ) &&
        /^[a-zA-Z0-9_-]+$/.test(i.id) &&
        typeof i.data === 'string' &&
        typeof i.inicio === 'string' &&
        dataValida(i.data) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(i.inicio) &&
        nome(modalidades, i.modalidade) &&
        (i.documentos == null ||
          (Array.isArray(i.documentos) &&
            i.documentos.every((d) => typeof d === 'string'))) &&
        (i.capacidade == null ||
          (Number.isInteger(i.capacidade) && i.capacidade >= 0)) &&
        [i.descricao, i.publico, i.atualizadoEm].every(
          (v) => v == null || typeof v === 'string',
        ),
    ) &&
    new Set(itens.map((i) => i.id)).size === itens.length
  );
}

export function destino(canal?: Canal | null) {
  if (canal?.validadoSMS !== true || typeof canal.valor !== 'string')
    return null;
  const texto = canal.valor.trim();
  if (!texto) return null;
  if (canal.tipo === 'presencial') return { texto, href: null };
  if (canal.tipo === 'telefone') {
    const numero = texto.replace(/[ ()-]/g, '');
    if (/^\+?\d{8,15}$/.test(numero)) return { texto, href: 'tel:' + numero };
  }
  if (canal.tipo === 'portal' || canal.tipo === 'whatsapp') {
    try {
      const url = new URL(texto);
      if (url.protocol !== 'https:' || url.username || url.password)
        return null;
      if (
        canal.tipo === 'whatsapp' &&
        (url.hostname !== 'wa.me' || !/^\/\d{10,15}$/.test(url.pathname))
      )
        return null;
      return {
        texto:
          canal.tipo === 'portal'
            ? 'Acessar portal oficial'
            : 'Abrir WhatsApp oficial',
        href: url.href,
      };
    } catch {
      return null;
    }
  }
  return null;
}

export function resumo(c: Consulta, cat: Catalogo) {
  const dias = intervalo(c);
  const datas = dias.length
    ? [dias[0], ...(dias.length > 1 ? [dias.at(-1)] : [])]
        .map((d) => (d ? dataLonga(d) : ''))
        .join(' a ')
    : '';
  return [
    datas,
    nome(cat.unidades, c.unidade),
    nome(cat.especialidades, c.especialidade),
    nome(modalidades, c.modalidade),
    nome(cat.bairros ?? [], c.bairro),
  ]
    .filter(Boolean)
    .join(' • ');
}
