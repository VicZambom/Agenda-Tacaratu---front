import styles from './Pagination.module.css';

export interface PaginationProps {
  pagina: number;
  totalPaginas: number;
  onMudarPagina: (pagina: number) => void;
  /** Nome do conteúdo paginado, usado no rótulo acessível. */
  rotulo?: string;
}

/** Paginação do Design System (Anterior · 1 · 2 · Próxima). */
export function Pagination({
  pagina,
  totalPaginas,
  onMudarPagina,
  rotulo = 'Paginação',
}: PaginationProps) {
  if (totalPaginas <= 1) return null;

  const paginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);

  return (
    <nav aria-label={rotulo} className={styles.nav}>
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={styles.button}
            onClick={() => onMudarPagina(pagina - 1)}
            disabled={pagina === 1}
          >
            Anterior
          </button>
        </li>
        {paginas.map((numero) => (
          <li key={numero}>
            <button
              type="button"
              className={`${styles.button} ${numero === pagina ? styles.current : ''}`.trim()}
              aria-current={numero === pagina ? 'page' : undefined}
              aria-label={`Página ${numero}`}
              onClick={() => onMudarPagina(numero)}
            >
              {numero}
            </button>
          </li>
        ))}
        <li>
          <button
            type="button"
            className={styles.button}
            onClick={() => onMudarPagina(pagina + 1)}
            disabled={pagina === totalPaginas}
          >
            Próxima
          </button>
        </li>
      </ul>
    </nav>
  );
}
