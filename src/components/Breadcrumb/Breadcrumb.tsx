import styles from './Breadcrumb.module.css';

export interface ItemBreadcrumb {
  rotulo: string;
  /** Rota do item; o último item (página atual) não tem link. */
  para?: string;
}

/**
 * Trilha de retorno (RF-006). Os links podem carregar os filtros da busca
 * (ex.: "/painel/usuarios?perfil=...") para voltar sem reiniciar a consulta.
 */
export function Breadcrumb({ itens }: { itens: ItemBreadcrumb[] }) {
  return (
    <nav aria-label="Você está em" className={styles.nav}>
      <ol className={styles.list}>
        {itens.map((item, indice) => {
          const atual = indice === itens.length - 1;
          return (
            <li key={`${item.rotulo}-${indice}`} className={styles.item}>
              {atual || !item.para ? (
                <span
                  aria-current={atual ? 'page' : undefined}
                  className={styles.current}
                >
                  {item.rotulo}
                </span>
              ) : (
                <a href={item.para} className={styles.link}>
                  {item.rotulo}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
