import type { ReactNode } from 'react';
import { Icon, type NomeIcone } from '../Icon/Icon';
import styles from './Badge.module.css';

export type TomBadge =
  'sucesso' | 'erro' | 'aviso' | 'info' | 'neutro' | 'marca';

export interface BadgeProps {
  tom: TomBadge;
  icone?: NomeIcone;
  children: ReactNode;
  /** "contorno" diferencia estados também pelo estilo da borda. */
  estilo?: 'solido' | 'contorno' | 'tracejado';
}

/**
 * Selo (pílula) de status. Cada estado tem texto + ícone + estilo de borda,
 * para não depender só da cor (RNF-ACC-10 e modos de daltonismo).
 */
export function Badge({ tom, icone, children, estilo = 'solido' }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tom]} ${styles[estilo]}`}>
      {icone && <Icon nome={icone} tamanho="sm" />}
      <span>{children}</span>
    </span>
  );
}
