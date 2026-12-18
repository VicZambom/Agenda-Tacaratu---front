import { useEffect, useRef, useState } from 'react';
import type { MetodoAcesso, UnidadeSaude } from '../../types';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Button } from '../Button/Button';
import styles from './AuthPromptModal.module.css';

export interface AuthPromptModalProps {
  unidadeSelecionada: UnidadeSaude | null;
  metodoInicial: MetodoAcesso | null;
  onFechar: () => void;
}

/**
 * Modal acessível para explicar como entrar ou criar conta antes de marcar consulta.
 * Gerencia foco inicial e retorno de foco ao botão que abriu a janela,
 * fecha com Escape e não simula cadastro falso.
 */
export function AuthPromptModal({
  unidadeSelecionada,
  metodoInicial,
  onFechar,
}: AuthPromptModalProps) {
  const [metodoSelecionado, setMetodoSelecionado] =
    useState<MetodoAcesso | null>(metodoInicial);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const elementoAnterior =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.classList.add('modal-open');
    botaoFecharRef.current?.focus();

    const handleKeyDown = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        onFechar();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('modal-open');
      elementoAnterior?.focus();
    };
  }, [onFechar]);

  return (
    <div className={styles.overlay}>
      {/* Botão semântico de fundo para fechar ao clicar fora sem usar div clicável */}
      <button
        type="button"
        className={styles.backdropButton}
        aria-label="Fechar janela"
        tabIndex={-1}
        onClick={onFechar}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal-acesso"
        aria-describedby="descricao-modal-acesso"
        className={styles.dialog}
      >
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <BrandLogo variant="compact" surface="auto" alt="" />
            <p className={styles.overline}>Sua conta</p>
            <h2 id="titulo-modal-acesso" className={styles.title}>
              Entre ou crie uma conta para marcar
            </h2>
          </div>

          <button
            ref={botaoFecharRef}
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

        {unidadeSelecionada && (
          <p className={styles.selectedUnitBanner}>
            Você escolheu o posto: <strong>{unidadeSelecionada.nome}</strong> —
            entre ou crie uma conta para continuar.
          </p>
        )}

        <p id="descricao-modal-acesso" className={styles.description}>
          Para marcar consulta pelo site, escolha como prefere entrar: usando
          seu <strong>e-mail</strong> ou sua <strong>conta Gov.br</strong>.
        </p>

        <div className={styles.optionList}>
          <Button
            variant="primary"
            fullWidth
            onClick={() => setMetodoSelecionado('email')}
          >
            Entrar ou criar conta com e-mail
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => setMetodoSelecionado('govbr')}
          >
            Entrar com conta Gov.br
          </Button>
        </div>

        {metodoSelecionado && (
          <p className={styles.selectionFeedback} role="status">
            {metodoSelecionado === 'email'
              ? 'Você escolheu usar seu e-mail. A tela para entrar e criar conta com e-mail será ligada na próxima etapa.'
              : 'Você escolheu usar sua conta Gov.br. A entrada oficial com o Gov.br será ligada na próxima etapa.'}
          </p>
        )}

        <p className={styles.previewNotice}>
          <strong>Prévia do site:</strong> esta janela mostra como será a
          entrada para marcar consultas. O cadastro real com e-mail e Gov.br
          ainda será ligado nas próximas etapas.
        </p>

        <div className={styles.footer}>
          <Button variant="outline" onClick={onFechar}>
            Continuar vendo os postos
          </Button>
        </div>
      </div>
    </div>
  );
}
