import { avaliarSenha, type ContextoSenha } from '../../utils/senha';
import { Icon } from '../Icon/Icon';
import styles from './PasswordRequirements.module.css';

export interface PasswordRequirementsProps {
  id: string;
  senha: string;
  contexto?: ContextoSenha;
}

/**
 * Lista dos requisitos de senha forte (RNF-SEG-10), atualizada enquanto a
 * pessoa digita. Cada item mostra ícone + texto "atendido / pendente" para
 * não depender só da cor. A lista é ligada ao campo por aria-describedby.
 */
export function PasswordRequirements({
  id,
  senha,
  contexto,
}: PasswordRequirementsProps) {
  const { resultados, atendidas, total } = avaliarSenha(senha, contexto);

  return (
    <div id={id} className={styles.box}>
      <p className={styles.title}>
        A senha precisa ter ({atendidas} de {total} atendidos):
      </p>
      <ul className={styles.list}>
        {resultados.map((regra) => (
          <li
            key={regra.id}
            className={`${styles.item} ${regra.atendida ? styles.ok : styles.pending}`}
          >
            <Icon
              nome={regra.atendida ? 'circulo-verificado' : 'circulo-x'}
              tamanho="sm"
            />
            <span>
              {regra.descricao}
              <span className="sr-only">
                {regra.atendida ? ' — atendido' : ' — pendente'}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
