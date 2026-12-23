import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';

/**
 * NAVEGAÇÃO DO PAINEL — sem biblioteca externa.
 *
 * O site público troca de página com links comuns (<a href>), como no App.tsx.
 * Dentro de /painel, os links continuam sendo <a href>, mas o clique é
 * interceptado para trocar de tela sem recarregar. Assim o login e os dados
 * em memória (ex.: senhas de demonstração) não se perdem a cada clique.
 *
 * Usa só a History API do navegador: pushState / replaceState / popstate.
 */

export interface Rota {
  pathname: string;
  search: string;
  /** Dados extras da navegação (ex.: mensagem de sucesso, página de origem). */
  estado: unknown;
}

const EVENTO_NAVEGOU = 'agenda-tacaratu:navegou';

let ultimaRota: Rota | null = null;

/** Mantém o mesmo objeto enquanto o endereço não muda (exigência do React). */
function lerRota(): Rota {
  const { pathname, search } = window.location;
  const estado: unknown = window.history.state;
  if (
    ultimaRota &&
    ultimaRota.pathname === pathname &&
    ultimaRota.search === search &&
    ultimaRota.estado === estado
  ) {
    return ultimaRota;
  }
  ultimaRota = { pathname, search, estado };
  return ultimaRota;
}

function assinar(avisar: () => void) {
  window.addEventListener('popstate', avisar);
  window.addEventListener(EVENTO_NAVEGOU, avisar);
  return () => {
    window.removeEventListener('popstate', avisar);
    window.removeEventListener(EVENTO_NAVEGOU, avisar);
  };
}

/** Endereço atual; o componente é atualizado a cada navegação. */
export function useRota(): Rota {
  return useSyncExternalStore(assinar, lerRota, lerRota);
}

export interface OpcoesNavegacao {
  /** Troca o endereço atual em vez de criar um novo no histórico. */
  substituir?: boolean;
  estado?: unknown;
}

/** Vai para outro endereço do painel sem recarregar a página. */
export function navegar(para: string, opcoes: OpcoesNavegacao = {}): void {
  const metodo = opcoes.substituir ? 'replaceState' : 'pushState';
  window.history[metodo](opcoes.estado ?? null, '', para);
  window.dispatchEvent(new Event(EVENTO_NAVEGOU));
}

type NovosParametros =
  | Record<string, string>
  | URLSearchParams
  | ((anteriores: URLSearchParams) => URLSearchParams);

/** Lê e altera os filtros da URL (?busca=...&pagina=2). */
export function useParametrosBusca(): [
  URLSearchParams,
  (novos: NovosParametros, opcoes?: OpcoesNavegacao) => void,
] {
  const { search } = useRota();
  const parametros = useMemo(() => new URLSearchParams(search), [search]);
  const alterar = useCallback(
    (novos: NovosParametros, opcoes?: OpcoesNavegacao) => {
      const valor =
        typeof novos === 'function'
          ? novos(new URLSearchParams(window.location.search))
          : novos;
      const busca = new URLSearchParams(valor).toString();
      navegar(`${window.location.pathname}${busca ? `?${busca}` : ''}`, opcoes);
    },
    [],
  );
  return [parametros, alterar];
}

/**
 * Faz os links <a href="/painel/..."> trocarem de tela sem recarregar.
 * Cliques com Ctrl/Cmd, botão do meio, target="_blank" ou para fora do
 * painel seguem o comportamento normal do navegador.
 */
export function useLinksInternos(prefixo = '/painel'): void {
  useEffect(() => {
    function aoClicar(evento: MouseEvent) {
      if (
        evento.defaultPrevented ||
        evento.button !== 0 ||
        evento.metaKey ||
        evento.ctrlKey ||
        evento.shiftKey ||
        evento.altKey
      ) {
        return;
      }
      const alvo = evento.target;
      if (!(alvo instanceof Element)) return;
      const link = alvo.closest('a');
      if (!link || link.target || link.hasAttribute('download')) return;

      const url = new URL(link.href, window.location.href);
      const interno =
        url.origin === window.location.origin &&
        (url.pathname === prefixo || url.pathname.startsWith(`${prefixo}/`));
      if (!interno) return;

      evento.preventDefault();
      navegar(`${url.pathname}${url.search}${url.hash}`);
    }

    document.addEventListener('click', aoClicar);
    return () => document.removeEventListener('click', aoClicar);
  }, [prefixo]);
}
