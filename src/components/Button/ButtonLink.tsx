import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { classesBotao, type VarianteBotao } from './classesBotao';

export interface ButtonLinkProps {
  children: ReactNode;
  /** Rota interna (ex.: "/agenda") ou endereço externo quando `externo`. */
  to: string;
  variant?: VarianteBotao;
  fullWidth?: boolean;
  icone?: ReactNode;
  /** Abre em nova aba com rel seguro e avisa o leitor de tela. */
  externo?: boolean;
  onClick?: () => void;
  tamanho?: 'md' | 'sm';
  ariaLabel?: string;
}

/**
 * Link com aparência de botão. Use quando a ação NAVEGA para outra página
 * (semântica de link), e <Button> quando a ação acontece na própria tela.
 */
export function ButtonLink({
  children,
  to,
  variant = 'primary',
  fullWidth = false,
  icone,
  externo = false,
  onClick,
  tamanho = 'md',
  ariaLabel,
}: ButtonLinkProps) {
  const className = classesBotao(variant, fullWidth, tamanho);

  if (externo || /^(https?:|tel:|mailto:)/.test(to)) {
    const novaAba = /^https?:/.test(to);
    return (
      <a
        href={to}
        className={className}
        onClick={onClick}
        aria-label={ariaLabel}
        target={novaAba ? '_blank' : undefined}
        rel={novaAba ? 'noopener noreferrer' : undefined}
      >
        {icone}
        <span>{children}</span>
        {novaAba && <span className="sr-only"> (abre em nova aba)</span>}
      </a>
    );
  }

  return (
    <Link
      to={to}
      className={className}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {icone}
      <span>{children}</span>
    </Link>
  );
}
