import { useLayoutEffect, useRef } from 'react';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Button } from '../Button/Button';
import { ButtonLink } from '../Button/ButtonLink';
import styles from './AuthPromptModal.module.css';

interface AuthPromptModalProps {
  onFechar: () => void;
  linkConta?: string | undefined;
}

export function AuthPromptModal({ onFechar, linkConta }: AuthPromptModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const origem = document.activeElement;
    dialog.showModal();
    document.body.classList.add('modal-open');
    return () => {
      dialog.close();
      if (origem instanceof HTMLElement) origem.focus();
      document.body.classList.remove('modal-open');
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="titulo-modal-acesso"
      aria-describedby="descricao-modal-acesso"
      onCancel={(evento) => {
        evento.preventDefault();
        onFechar();
      }}
      onClick={(evento) => {
        if (evento.target === evento.currentTarget) {
          onFechar();
        }
      }}
    >
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <BrandLogo variant="compact" surface="auto" alt="" />
            <p className={styles.overline}>Sua conta</p>
            <h2 id="titulo-modal-acesso" className={styles.title}>
              Acesso à conta
            </h2>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            aria-label="Fechar"
            onClick={onFechar}
          >
            <svg
              className={styles.closeIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        {linkConta ? (
          <p id="descricao-modal-acesso">
            <ButtonLink href={linkConta}>Meus agendamentos</ButtonLink>
          </p>
        ) : (
          <p id="descricao-modal-acesso" className={styles.description}>
            O acesso à conta está indisponível. Você pode consultar os
            atendimentos sem entrar.
          </p>
        )}
        <div className={styles.footer}>
          <Button variant="outline" onClick={onFechar}>
            Continuar sem entrar
          </Button>
        </div>
      </div>
    </dialog>
  );
}
