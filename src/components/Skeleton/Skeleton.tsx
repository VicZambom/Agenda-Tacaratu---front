import styles from './Skeleton.module.css';

export interface SkeletonProps {
  /** Quantidade de cartões fantasmas. */
  cartoes?: number;
  /** Texto anunciado ao leitor de tela enquanto carrega. */
  rotulo?: string;
}

/**
 * Carregamento em "esqueleto" (Design System: Skeleton / Loading).
 * O conteúdo visual é decorativo; o leitor de tela ouve apenas o rótulo.
 */
export function Skeleton({
  cartoes = 3,
  rotulo = 'Carregando informações',
}: SkeletonProps) {
  return (
    <div className={styles.wrapper} role="status" aria-live="polite">
      <span className="sr-only">{rotulo}</span>
      {Array.from({ length: cartoes }, (_, indice) => (
        <div key={indice} className={styles.card} aria-hidden="true">
          <span className={`${styles.line} ${styles.lineShort}`} />
          <span className={styles.line} />
          <span className={`${styles.line} ${styles.lineMedium}`} />
        </div>
      ))}
    </div>
  );
}
