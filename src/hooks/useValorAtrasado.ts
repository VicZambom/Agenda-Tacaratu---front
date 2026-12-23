import { useEffect, useState } from 'react';

/**
 * Devolve o valor só depois que ele para de mudar por `atraso` ms.
 * Útil em campos de busca, para não consultar a API a cada tecla.
 */
export function useValorAtrasado<T>(valor: T, atraso = 350): T {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const temporizador = window.setTimeout(() => setAtrasado(valor), atraso);
    return () => window.clearTimeout(temporizador);
  }, [valor, atraso]);
  return atrasado;
}
