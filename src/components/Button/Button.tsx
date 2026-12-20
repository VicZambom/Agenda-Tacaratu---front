import type { ReactNode } from 'react';
// As classes (CSS Module) ficam em classesBotao.ts para serem reaproveitadas pelo ButtonLink.
import { classesBotao, type VarianteBotao } from './classesBotao';
import styles from './Button.module.css';

/**
 * A interface define exatamente quais propriedades (props) este botão aceita.
 * Propriedades com "?" são opcionais.
 */
export interface ButtonProps {
  children: ReactNode;
  variant?: VarianteBotao;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  ariaLabel?: string;
  /** Ícone exibido antes do texto (use o componente <Icon />). */
  icone?: ReactNode;
  /** Ícone exibido depois do texto (ex.: seta "Próximo"). */
  iconeFinal?: ReactNode;
  /** Mostra o indicador de carregamento e impede cliques repetidos. */
  carregando?: boolean;
  /** Texto lido pelo leitor de tela enquanto carrega. */
  textoCarregando?: string;
  ariaDescribedBy?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
  ariaPressed?: boolean;
  tamanho?: 'md' | 'sm';
}

/**
 * Componente de botão acessível reutilizável.
 * Valores padrão: variant = 'primary', type = 'button', disabled = false, fullWidth = false.
 */
export function Button({
  children,
  variant = 'primary',
  type = 'button',
  onClick,
  disabled = false,
  fullWidth = false,
  ariaLabel,
  icone,
  iconeFinal,
  carregando = false,
  textoCarregando = 'Carregando',
  ariaDescribedBy,
  ariaExpanded,
  ariaControls,
  ariaPressed,
  tamanho = 'md',
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classesBotao(variant, fullWidth, tamanho)}
      onClick={carregando ? undefined : onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-busy={carregando || undefined}
      aria-describedby={ariaDescribedBy}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      aria-pressed={ariaPressed}
    >
      {carregando ? (
        <span className={styles.spinner} aria-hidden="true" />
      ) : (
        icone
      )}
      <span>{children}</span>
      {!carregando && iconeFinal}
      {carregando && <span className="sr-only">{textoCarregando}</span>}
    </button>
  );
}
