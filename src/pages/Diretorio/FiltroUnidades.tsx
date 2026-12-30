import form from '../../components/Form/Form.module.css';
import { Icon } from '../../components/Icon/Icon';
import styles from './FiltroUnidades.module.css';

interface FiltroUnidadesProps {
  id: string;
  label: string;
  value: string;
  onChange: (valor: string) => void;
  opcaoVazia: string;
  opcoes: string[];
}

export function FiltroUnidades({
  id,
  label,
  value,
  onChange,
  opcaoVazia,
  opcoes,
}: FiltroUnidadesProps) {
  return (
    <div className={form.field}>
      <label htmlFor={id} className={form.label}>
        {label}
      </label>
      <div className={form.control}>
        <select
          id={id}
          name={id}
          className={`${form.select} ${styles.seletor}`}
          value={value}
          onChange={(evento) => onChange(evento.target.value)}
        >
          <option value="">{opcaoVazia}</option>
          {opcoes.map((opcao) => (
            <option key={opcao} value={opcao}>
              {opcao}
            </option>
          ))}
        </select>
        {/* O select nativo continua recebendo o foco e todos os eventos. */}
        <span className={`${form.select} ${styles.valor}`} aria-hidden="true">
          {value || opcaoVazia}
        </span>
        <Icon
          nome="seta-baixo"
          className={`${form.selectIcon} ${styles.seta}`}
        />
      </div>
    </div>
  );
}
