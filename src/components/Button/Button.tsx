import type { ReactNode } from 'react';
// O CSS Module isola as classes deste componente, evitando conflito de nomes entre telas.
import styles from './Button.module.css';

/**
 * A interface define exatamente quais propriedades (props) este botão aceita.
 * Propriedades com "?" são opcionais.
 */
export interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  ariaLabel?: string;
}

/**
 * Componente-exemplo de botão acessível reutilizável.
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
}: ButtonProps) {
  const variantClass =
    variant === 'secondary'
      ? styles.secondary
      : variant === 'outline'
        ? styles.outline
        : styles.primary;

  const widthClass = fullWidth ? styles.fullWidth : '';

  return (
    <button
      type={type}
      className={`${styles.button} ${variantClass} ${widthClass}`.trim()}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}
