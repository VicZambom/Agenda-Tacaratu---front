import type { ReactNode, Ref } from 'react';
import { Icon, type NomeIcone } from '../Icon/Icon';
import styles from './Alert.module.css';

export type TomAlerta = 'info' | 'sucesso' | 'aviso' | 'erro';

const ICONES: Record<TomAlerta, NomeIcone> = {
  info: 'info',
  sucesso: 'circulo-verificado',
  aviso: 'alerta',
  erro: 'circulo-x',
};

export interface AlertProps {
  tom?: TomAlerta;
  titulo?: string;
  children?: ReactNode;
  /**
   * "assertivo" anuncia na hora (erros de envio); "educado" espera o leitor
   * terminar; "nenhum" para avisos fixos da página.
   */
  anuncio?: 'assertivo' | 'educado' | 'nenhum';
  /** Permite levar o foco ao alerta (ex.: resumo de erros do formulário). */
  ref?: Ref<HTMLDivElement>;
  id?: string;
  acoes?: ReactNode;
}

/** Mensagem de status com ícone, título e texto (nunca só cor — RNF-ACC-10). */
export function Alert({
  tom = 'info',
  titulo,
  children,
  anuncio = 'nenhum',
  ref,
  id,
  acoes,
}: AlertProps) {
  const role =
    anuncio === 'assertivo'
      ? 'alert'
      : anuncio === 'educado'
        ? 'status'
        : undefined;

  return (
    <div
      ref={ref}
      id={id}
      role={role}
      tabIndex={ref ? -1 : undefined}
      className={`${styles.alert} ${styles[tom]}`}
    >
      <Icon nome={ICONES[tom]} className={styles.icon} />
      <div className={styles.content}>
        {titulo && <p className={styles.title}>{titulo}</p>}
        {children && <div className={styles.body}>{children}</div>}
        {acoes && <div className={styles.actions}>{acoes}</div>}
      </div>
    </div>
  );
}
