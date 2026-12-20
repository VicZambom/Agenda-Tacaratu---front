import { useState, type ReactNode, type Ref } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Form.module.css';
import { TextField } from './TextField';

export interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (valor: string) => void;
  autoComplete: 'current-password' | 'new-password';
  dica?: ReactNode;
  erro?: string;
  obrigatorio?: boolean;
  ref?: Ref<HTMLInputElement>;
  ariaDescribedByExtra?: string;
}

/**
 * Campo de senha com botão "mostrar / ocultar" (Design System: ícone de olho).
 * O botão anuncia o estado pelo aria-pressed e pelo nome acessível.
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  dica,
  erro,
  obrigatorio = true,
  ref,
  ariaDescribedByExtra,
}: PasswordFieldProps) {
  const [visivel, setVisivel] = useState(false);

  return (
    <TextField
      ref={ref}
      id={id}
      label={label}
      type={visivel ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
      dica={dica}
      erro={erro}
      obrigatorio={obrigatorio}
      ariaDescribedByExtra={ariaDescribedByExtra}
      iconeInicial={<Icon nome="cadeado" />}
      botaoFinal={
        <button
          type="button"
          className={styles.trailingButton}
          aria-pressed={visivel}
          aria-controls={id}
          aria-label={visivel ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setVisivel((v) => !v)}
        >
          <Icon nome={visivel ? 'olho-fechado' : 'olho'} />
        </button>
      }
    />
  );
}
