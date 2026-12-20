import type { ReactNode, ComponentPropsWithoutRef } from 'react';
// O CSS Module isola as classes deste componente, evitando conflito de nomes entre telas.
import styles from './Button.module.css';

/**
 * A interface define exatamente quais propriedades (props) este botão aceita.
 * Propriedades com "?" são opcionais.
 */
export interface ButtonProps extends Pick<
  ComponentPropsWithoutRef<'button'>,
  'aria-pressed' | 'aria-description'
> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  ariaLabel?: string;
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
  ...atributos
}: ButtonProps) {
  return (
    <button
      type={type}
      {...atributos}
      className={classesBotao(variant, fullWidth)}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}

function classesBotao(variant: ButtonProps['variant'], fullWidth?: boolean) {
  const variantClass =
    variant === 'secondary'
      ? styles.secondary
      : variant === 'outline'
        ? styles.outline
        : styles.primary;

  const widthClass = fullWidth ? styles.fullWidth : '';

  return [styles.button, variantClass, widthClass].filter(Boolean).join(' ');
}
