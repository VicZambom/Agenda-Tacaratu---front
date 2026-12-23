import type { ReactNode, ComponentPropsWithoutRef, Ref } from 'react';
// O CSS Module isola as classes deste componente, evitando conflito de nomes entre telas.
import styles from './Button.module.css';

/**
 * A interface define exatamente quais propriedades (props) este botão aceita.
 * Propriedades com "?" são opcionais.
 */
export interface ButtonProps extends Pick<
  ComponentPropsWithoutRef<'button'>,
  | 'aria-pressed'
  | 'aria-description'
  | 'aria-describedby'
  | 'aria-expanded'
  | 'aria-controls'
> {
  children: ReactNode;
  /** ghost (só texto) e danger (ações destrutivas) são usados no painel. */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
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
  tamanho?: 'md' | 'sm';
  /** Permite levar o foco ao botão (ex.: depois de remover um item). */
  ref?: Ref<HTMLButtonElement>;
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
  tamanho = 'md',
  ...atributos
}: ButtonProps) {
  return (
    <button
      type={type}
      {...atributos}
      className={classesBotao(variant, fullWidth, tamanho)}
      onClick={carregando ? undefined : onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-busy={carregando || undefined}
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

function classesBotao(
  variant: ButtonProps['variant'],
  fullWidth?: boolean,
  tamanho?: ButtonProps['tamanho'],
) {
  const variantClass =
    variant === 'secondary'
      ? styles.secondary
      : variant === 'outline'
        ? styles.outline
        : variant === 'ghost'
          ? styles.ghost
          : variant === 'danger'
            ? styles.danger
            : styles.primary;

  const widthClass = fullWidth ? styles.fullWidth : '';
  const tamanhoClass = tamanho === 'sm' ? styles.small : '';

  return [styles.button, variantClass, widthClass, tamanhoClass]
    .filter(Boolean)
    .join(' ');
}
