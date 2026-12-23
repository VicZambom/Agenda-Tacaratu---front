import type { ReactNode } from 'react';
import { Icon } from '../Icon/Icon';
import styles from './Form.module.css';

export interface OpcaoSelect {
  valor: string;
  rotulo: string;
}

export interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (valor: string) => void;
  opcoes: OpcaoSelect[];
  /** Primeira opção vazia (ex.: "Todas as unidades"). */
  opcaoVazia?: string;
  dica?: ReactNode;
  erro?: string;
  obrigatorio?: boolean;
  mostrarOpcional?: boolean;
  disabled?: boolean;
}

/** Select nativo estilizado — mantém o comportamento acessível do navegador. */
export function SelectField({
  id,
  label,
  value,
  onChange,
  opcoes,
  opcaoVazia,
  dica,
  erro,
  obrigatorio = false,
  mostrarOpcional = false,
  disabled,
}: SelectFieldProps) {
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
      <div className={styles.control}>
        <select
          id={id}
          name={id}
          className={`${styles.select} ${erro ? styles.invalid : ''}`.trim()}
          value={value}
          onChange={(evento) => onChange(evento.target.value)}
          required={obrigatorio}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descritores || undefined}
          disabled={disabled}
        >
          {opcaoVazia !== undefined && <option value="">{opcaoVazia}</option>}
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
        <Icon nome="seta-baixo" className={styles.selectIcon} />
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
