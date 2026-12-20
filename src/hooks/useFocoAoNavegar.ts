import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Ao trocar de rota, leva o foco para o conteúdo principal e volta ao topo.
 * Sem isso, quem usa teclado ou leitor de tela continua "preso" no link
 * clicado e não percebe que a página mudou (RNF-ACC-05 / RNF-ACC-07).
 * Mudanças só nos filtros (query string) não movem o foco.
 */
export function useFocoAoNavegar(idConteudo = 'conteudo-principal') {
  const { pathname } = useLocation();
  const primeiraRenderizacao = useRef(true);

  useEffect(() => {
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    document.getElementById(idConteudo)?.focus({ preventScroll: true });
  }, [pathname, idConteudo]);
}
