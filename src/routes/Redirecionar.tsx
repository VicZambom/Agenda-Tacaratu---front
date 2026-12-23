import { useEffect } from 'react';
import { navegar } from './navegacao';

export interface RedirecionarProps {
  para: string;
  estado?: unknown;
}

/** Leva para outro endereço assim que aparece (substitui o atual no histórico). */
export function Redirecionar({ para, estado }: RedirecionarProps) {
  useEffect(() => {
    navegar(para, { substituir: true, estado });
  }, [para, estado]);
  return null;
}
