import type { HTMLInputAutoCompleteAttribute, ReactNode, Ref } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Form.module.css';

export interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (valor: string) => void;
  type?: 'text' | 'email' | 'password' | 'search' | 'date' | 'tel' | 'time';
  /** Instrução exibida ANTES do campo (RNF-ACC-06). */
  dica?: ReactNode;
  /** Mensagem de erro em linguagem simples; quando presente o campo fica inválido. */
  erro?: string;
  obrigatorio?: boolean;
  /** Mostra "(opcional)" ao lado do rótulo (RNF-LGPD-02). */
  mostrarOpcional?: boolean;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  inputMode?: 'text' | 'numeric' | 'email' | 'search' | 'tel';
  placeholder?: string;
  iconeInicial?: ReactNode;
  /** Botão dentro do campo à direita (ex.: mostrar senha). */
  botaoFinal?: ReactNode;
  maxLength?: number;
  pattern?: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: () => void;
  ariaDescribedByExtra?: string;
  className?: string;
}

/**
 * Campo de texto acessível: rótulo associado, dica antes do campo, erro com
 * ícone e aria-invalid / aria-describedby corretos.
 */
export function TextField({
  id,
  label,
  value,
  onChange,
  type = 'text',
  dica,
  erro,
  obrigatorio = false,
  mostrarOpcional = false,
  autoComplete,
  inputMode,
  placeholder,
  iconeInicial,
  botaoFinal,
  maxLength,
  pattern,
  min,
  max,
  disabled,
  name,
  ref,
  onBlur,
  ariaDescribedByExtra,
  className,
}: TextFieldProps) {
  const idDica = dica ? `${id}-dica` : undefined;
  const idErro = erro ? `${id}-erro` : undefined;
  const descritores = [idDica, idErro, ariaDescribedByExtra]
    .filter(Boolean)
    .join(' ');

  const classesInput = [
    styles.input,
    iconeInicial ? styles.withLeadingIcon : '',
    botaoFinal ? styles.withTrailingButton : '',
    erro ? styles.invalid : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`${styles.field} ${className ?? ''}`.trim()}>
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

      <div className={styles.control}>
        {iconeInicial && (
          <span className={styles.leadingIcon}>{iconeInicial}</span>
        )}
        <input
          ref={ref}
          id={id}
          name={name ?? id}
          type={type}
          className={classesInput}
          value={value}
          onChange={(evento) => onChange(evento.target.value)}
          onBlur={onBlur}
          required={obrigatorio}
          aria-required={obrigatorio || undefined}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descritores || undefined}
          autoComplete={autoComplete}
          inputMode={inputMode}
          placeholder={placeholder}
          maxLength={maxLength}
          pattern={pattern}
          min={min}
          max={max}
          disabled={disabled}
        />
        {botaoFinal}
      </div>

      {erro && (
        <p id={idErro} className={styles.error}>
          <Icon nome="alerta" tamanho="sm" />
          <span>{erro}</span>
        </p>
      )}
    </div>
  );
}
