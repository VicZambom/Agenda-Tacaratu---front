import { CANAIS, ORDEM_CANAIS } from '../../constants/canais';
import type { CanalOficial, TipoCanal } from '../../types/canais';
import { SelectField } from '../Form/SelectField';
import { TextField } from '../Form/TextField';
import formStyles from '../Form/Form.module.css';
import styles from './CanalOficialCampos.module.css';

export interface CanalOficialCamposProps {
  /** Prefixo dos ids dos campos, ex.: "contato-c1". */
  idBase: string;
  canal: CanalOficial;
  onChange: (canal: CanalOficial) => void;
  erroValor?: string;
  disabled?: boolean;
}

/**
 * Campos de um canal oficial de atendimento (RF-086): tipo, contato e a
 * confirmação de que a Secretaria validou o canal.
 */
export function CanalOficialCampos({
  idBase,
  canal,
  onChange,
  erroValor,
  disabled,
}: CanalOficialCamposProps) {
  const definicao = CANAIS[canal.tipo];
  return (
    <div className={styles.campos}>
      <SelectField
        id={`${idBase}-tipo`}
        label="Tipo de canal"
        value={canal.tipo}
        onChange={(tipo) => onChange({ ...canal, tipo: tipo as TipoCanal })}
        opcoes={ORDEM_CANAIS.map((tipo) => ({
          valor: tipo,
          rotulo: CANAIS[tipo].rotulo,
        }))}
        disabled={disabled}
      />
      <TextField
        id={`${idBase}-valor`}
        label={canal.tipo === 'presencial' ? 'Orientação' : 'Contato'}
        type={
          canal.tipo === 'telefone' || canal.tipo === 'whatsapp'
            ? 'tel'
            : canal.tipo === 'email'
              ? 'email'
              : 'text'
        }
        value={canal.valor}
        onChange={(valor) => onChange({ ...canal, valor })}
        dica={`Exemplo: ${definicao.exemplo}`}
        erro={erroValor}
        obrigatorio
        autoComplete="off"
        disabled={disabled}
      />
      <label className={`${formStyles.checkbox} ${styles.validado}`}>
        <input
          type="checkbox"
          checked={canal.validadoSMS}
          onChange={(evento) =>
            onChange({ ...canal, validadoSMS: evento.target.checked })
          }
          disabled={disabled}
        />
        Canal confirmado pela Secretaria de Saúde
      </label>
    </div>
  );
}
