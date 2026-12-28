import type { ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Form.module.css';

export interface TextAreaFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (valor: string) => void;
  dica?: ReactNode;
  erro?: string;
  obrigatorio?: boolean;
  mostrarOpcional?: boolean;
  linhas?: number;
  maxLength?: number;
  disabled?: boolean;
}

/** Área de texto com o mesmo padrão acessível do TextField. */
export function TextAreaField({
  id,
  label,
  value,
  onChange,
  dica,
  erro,
  obrigatorio = false,
  mostrarOpcional = false,
  linhas = 3,
  maxLength,
  disabled,
}: TextAreaFieldProps) {
  const idDica = dica ? `${id}-dica` : undefined;
  const idErro = erro ? `${id}-erro` : undefined;
  const descritores = [idDica, idErro].filter(Boolean).join(' ');

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {mostrarOpcional && !obrigatorio && (
          <span className={styles.optional}>(opcional)</span>
        )}
      </label>
      {dica && (
        <p id={idDica} className={styles.hint}>
          {dica}
        </p>
      )}
      <textarea
        id={id}
        name={id}
        rows={linhas}
        className={`${styles.input} ${styles.textarea} ${erro ? styles.invalid : ''}`.trim()}
        value={value}
        onChange={(evento) => onChange(evento.target.value)}
        required={obrigatorio}
        aria-required={obrigatorio || undefined}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descritores || undefined}
        maxLength={maxLength}
        disabled={disabled}
      />
      {erro && (
        <p id={idErro} className={styles.error}>
          <Icon nome="alerta" tamanho="sm" />
          <span>{erro}</span>
        </p>
      )}
    </div>
  );
}
