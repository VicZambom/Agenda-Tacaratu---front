import type { AvisoUnidade, UnidadeDiretorio } from '../types/diretorio';
import { normalizarTexto } from './texto';

export type SituacaoAviso = 'vigente' | 'agendado' | 'encerrado';

/** Compara datas AAAA-MM-DD (o formato permite comparar como texto). */
export function situacaoAviso(aviso: AvisoUnidade, dia: string): SituacaoAviso {
  if (dia < aviso.inicio) return 'agendado';
  if (dia > aviso.fim) return 'encerrado';
  return 'vigente';
}

export function avisosVigentes(unidade: UnidadeDiretorio, dia: string) {
  return unidade.avisos.filter((a) => situacaoAviso(a, dia) === 'vigente');
}

/** "21/12/2026" a partir de "2026-12-21", sem erro de fuso horário. */
export function dataCurta(data: string): string {
  const [ano, mes, dia] = data.split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : data;
}

/** "de 21/12/2026 a 02/01/2027" ou "em 21/12/2026". */
export function periodoAviso(aviso: AvisoUnidade): string {
  return aviso.inicio === aviso.fim
    ? `em ${dataCurta(aviso.inicio)}`
    : `de ${dataCurta(aviso.inicio)} a ${dataCurta(aviso.fim)}`;
}

export interface FiltroDiretorio {
  busca: string;
  servico: string;
  localidade: string;
}

/** RF-036: busca por nome da unidade, serviço prestado e bairro/localidade. */
export function filtrarDiretorio(
  unidades: UnidadeDiretorio[],
  { busca, servico, localidade }: FiltroDiretorio,
): UnidadeDiretorio[] {
  const termo = normalizarTexto(busca);
  return unidades.filter((u) => {
    if (localidade && u.localidade !== localidade) return false;
    if (servico && !u.servicos.includes(servico)) return false;
    if (!termo) return true;
    return normalizarTexto(
      [u.nome, u.bairro, u.localidade, u.endereco, ...u.servicos].join(' '),
    ).includes(termo);
  });
}

/** Lista sem repetição, em ordem alfabética. */
export function valoresUnicos(valores: string[]): string[] {
  return [...new Set(valores.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'pt-BR'),
  );
}
