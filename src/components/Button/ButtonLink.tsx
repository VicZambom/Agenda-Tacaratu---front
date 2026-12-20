import type { ComponentPropsWithoutRef } from 'react';
import type { ButtonProps } from './Button';
import styles from './ButtonLink.module.css';

interface ButtonLinkProps
  extends
    ComponentPropsWithoutRef<'a'>,
    Pick<ButtonProps, 'variant' | 'fullWidth'> {}

export function ButtonLink({
  variant = 'primary',
  fullWidth,
  ...link
}: ButtonLinkProps) {
  const classes = [styles[variant], fullWidth && styles.fullWidth]
    .filter(Boolean)
    .join(' ');
  return <a {...link} className={classes} />;
}
