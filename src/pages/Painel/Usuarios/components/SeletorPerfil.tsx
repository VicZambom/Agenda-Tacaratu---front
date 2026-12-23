import { Badge } from '../../../../components/Badge/Badge';
import { ORDEM_PERFIS, PERFIS } from '../../../../constants/permissoes';
import type { PerfilUsuario } from '../../../../types';
import styles from './SeletorPerfil.module.css';

export interface SeletorPerfilProps {
  valor: PerfilUsuario;
  onChange: (perfil: PerfilUsuario) => void;
  disabled?: boolean;
}

/** Escolha do perfil em cartões de opção (radio), com quem usa e o que faz. */
export function SeletorPerfil({
  valor,
  onChange,
  disabled,
}: SeletorPerfilProps) {
  return (
    <fieldset className={styles.fieldset} id="campo-perfil">
      <legend className={styles.legend}>Perfil de acesso</legend>
      <p className={styles.hint}>
        O perfil define as permissões iniciais. Escolha o menor perfil que a
        pessoa precisa para trabalhar.
      </p>
      <div className={styles.grid}>
        {ORDEM_PERFIS.map((perfil) => {
          const def = PERFIS[perfil];
          const id = `perfil-${perfil}`;
          const selecionado = valor === perfil;
          return (
            <label
              key={perfil}
              htmlFor={id}
              className={`${styles.option} ${selecionado ? styles.optionSelected : ''}`.trim()}
            >
              <input
                id={id}
                type="radio"
                name="perfil"
                value={perfil}
                checked={selecionado}
                disabled={disabled}
                onChange={() => onChange(perfil)}
                className={styles.radio}
              />
              <span className={styles.content}>
                <span className={styles.title}>{def.rotulo}</span>
                <span className={styles.who}>{def.quemUsa}</span>
                <span className={styles.description}>{def.descricao}</span>
                {def.exigeDoisFatores && (
                  <Badge tom="info" icone="escudo" estilo="tracejado">
                    Exige verificação em duas etapas
                  </Badge>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
