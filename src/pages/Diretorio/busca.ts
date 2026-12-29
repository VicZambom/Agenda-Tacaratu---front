import type { UnidadeDiretorio } from '../../types/diretorio';
import { filtrarDiretorio, type FiltroDiretorio } from '../../utils/diretorio';

export const semFiltros: FiltroDiretorio = {
  busca: '',
  servico: '',
  localidade: '',
};

// Cada opção é validada no catálogo completo. Uma combinação sem resultados
// ainda pode ter dois filtros válidos.
export function conferirFiltros(
  filtros: FiltroDiretorio,
  servicos: string[],
  localidades: string[],
) {
  const semServico =
    filtros.servico !== '' && !servicos.includes(filtros.servico);
  const semLocalidade =
    filtros.localidade !== '' && !localidades.includes(filtros.localidade);

  let aviso = '';
  if (semServico && semLocalidade) {
    aviso =
      'O serviço e a localidade saíram da lista. Removemos esses dois filtros.';
  } else if (semServico) {
    aviso = 'O serviço saiu da lista. Removemos o filtro de serviço.';
  } else if (semLocalidade) {
    aviso = 'A localidade saiu da lista. Removemos o filtro de localidade.';
  }

  return {
    filtros: {
      busca: filtros.busca,
      servico: semServico ? '' : filtros.servico,
      localidade: semLocalidade ? '' : filtros.localidade,
    },
    aviso,
  };
}

// Compara uma expressão contínua, preservando a ordem das palavras.
export function buscarUnidades(
  unidades: UnidadeDiretorio[],
  filtros: FiltroDiretorio,
) {
  return filtrarDiretorio(unidades, {
    ...filtros,
    busca: filtros.busca.trim().replace(/\s+/g, ' '),
  });
}

// O texto livre fica somente na entrada de histórico do diretório.
export function guardarRetorno(filtros: FiltroDiretorio, id: string) {
  history.replaceState({ ...history.state, diretorio: { filtros, id } }, '');
}

export function lerRetorno() {
  const salvo: { id?: string; filtros?: FiltroDiretorio } | undefined =
    history.state?.diretorio;
  const filtros = salvo?.filtros;
  if (
    typeof salvo?.id !== 'string' ||
    typeof filtros?.busca !== 'string' ||
    typeof filtros.servico !== 'string' ||
    typeof filtros.localidade !== 'string'
  ) {
    return null;
  }
  return { filtros, id: salvo.id };
}
