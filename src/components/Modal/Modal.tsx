import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Modal.module.css';

export interface ModalProps {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  onFechar: () => void;
  /** Botões do rodapé. */
  acoes?: ReactNode;
  /** "alertdialog" para confirmações que exigem decisão (ex.: desativar acesso). */
  papel?: 'dialog' | 'alertdialog';
  /** Esconde o botão X (ex.: aviso de sessão, que exige uma escolha). */
  semBotaoFechar?: boolean;
}

/**
 * Janela modal baseada no <dialog> nativo com showModal():
 * - o navegador prende o foco dentro da janela e deixa o fundo inerte;
 * - Escape fecha (chamando onFechar);
 * - o foco volta ao elemento que abriu a janela.
 */
export function Modal({
  aberto,
  titulo,
  children,
  onFechar,
  acoes,
  papel = 'dialog',
  semBotaoFechar = false,
}: ModalProps) {
  const refDialog = useRef<HTMLDialogElement>(null);
  const idTitulo = useId();
  const idDescricao = useId();

  useEffect(() => {
    const dialog = refDialog.current;
    if (!dialog) return undefined;

    if (aberto && !dialog.open) {
      const anterior =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      dialog.showModal();
      document.body.classList.add('modal-open');
      return () => {
        if (dialog.open) dialog.close();
        document.body.classList.remove('modal-open');
        anterior?.focus();
      };
    }
    return undefined;
  }, [aberto]);

  if (!aberto) return null;

  return (
    <dialog
      ref={refDialog}
      className={styles.dialog}
      role={papel === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={idTitulo}
      aria-describedby={idDescricao}
      onCancel={(evento) => {
        evento.preventDefault();
        onFechar();
      }}
      onClick={(evento) => {
        if (!semBotaoFechar && evento.target === evento.currentTarget) {
          onFechar();
        }
      }}
    >
      <div className={styles.content}>
        <div className={styles.header}>
          <h2 id={idTitulo} className={styles.title}>
            {titulo}
          </h2>
          {!semBotaoFechar && (
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Fechar"
              onClick={onFechar}
            >
              <Icon nome="fechar" />
            </button>
          )}
        </div>
        <div id={idDescricao} className={styles.body}>
          {children}
        </div>
        {acoes && <div className={styles.footer}>{acoes}</div>}
      </div>
    </dialog>
  );
}
