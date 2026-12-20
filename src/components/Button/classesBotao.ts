import styles from './Button.module.css';

export type VarianteBotao =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';

/** Classes compartilhadas com o ButtonLink para manter o mesmo visual. */
export function classesBotao(
  variant: VarianteBotao = 'primary',
  fullWidth = false,
  tamanho: 'md' | 'sm' = 'md',
) {
  const variantClass = {
    primary: styles.primary,
    secondary: styles.secondary,
    outline: styles.outline,
    ghost: styles.ghost,
    danger: styles.danger,
  }[variant];
  return [
    styles.button,
    variantClass,
    fullWidth ? styles.fullWidth : '',
    tamanho === 'sm' ? styles.small : '',
  ]
    .filter(Boolean)
    .join(' ');
}
