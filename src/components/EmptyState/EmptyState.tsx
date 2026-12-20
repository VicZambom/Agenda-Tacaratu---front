import type { ReactNode } from 'react';
import { Icon, type NomeIcone } from '../Icon/Icon';
import styles from './EmptyState.module.css';

export interface EmptyStateProps {
  titulo: string;
  descricao: ReactNode;
  icone?: NomeIcone;
  acao?: ReactNode;
  /** Nível do título para manter a hierarquia correta da página. */
  nivelTitulo?: 'h2' | 'h3';
}

/** Estado vazio do Design System ("Sem atendimentos"). */
export function EmptyState({
  titulo,
  descricao,
  icone = 'agenda',
  acao,
  nivelTitulo = 'h3',
}: EmptyStateProps) {
  const Titulo = nivelTitulo;
  return (
    <div className={styles.empty}>
      <Icon nome={icone} tamanho="lg" className={styles.icon} />
      <div className={styles.content}>
        <Titulo className={styles.title}>{titulo}</Titulo>
        <p className={styles.description}>{descricao}</p>
        {acao && <div className={styles.action}>{acao}</div>}
      </div>
    </div>
  );
}
