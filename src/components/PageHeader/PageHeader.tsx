import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

export interface PageHeaderProps {
  /** Texto pequeno acima do título (overline do Design System). */
  sobretitulo?: string;
  titulo: string;
  descricao?: ReactNode;
  acoes?: ReactNode;
  /** Id do h1, útil para aria-labelledby da região principal. */
  idTitulo?: string;
}

/** Cabeçalho padrão das páginas internas: overline, h1, descrição e ações. */
export function PageHeader({
  sobretitulo,
  titulo,
  descricao,
  acoes,
  idTitulo,
}: PageHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.text}>
        {sobretitulo && <p className={styles.overline}>{sobretitulo}</p>}
        <h1 id={idTitulo} className={styles.title}>
          {titulo}
        </h1>
        {descricao && <p className={styles.description}>{descricao}</p>}
      </div>
      {acoes && <div className={styles.actions}>{acoes}</div>}
    </div>
  );
}
