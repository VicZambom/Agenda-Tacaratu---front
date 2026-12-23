import { useCallback, useSyncExternalStore } from 'react';

/**
 * Diz se uma media query do CSS está valendo agora (ex.: '(min-width: 64rem)')
 * e atualiza quando a tela muda de tamanho ou a fonte é aumentada.
 * Use quando um componente precisa existir em um só lugar da tela,
 * conforme o tamanho (esconder com CSS duplicaria ids e estados).
 */
export function useMediaQuery(consulta: string): boolean {
  const assinar = useCallback(
    (avisar: () => void) => {
      const lista = window.matchMedia(consulta);
      lista.addEventListener('change', avisar);
      return () => lista.removeEventListener('change', avisar);
    },
    [consulta],
  );

  return useSyncExternalStore(
    assinar,
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}
