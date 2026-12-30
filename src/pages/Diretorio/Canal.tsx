import { Icon } from '../../components/Icon/Icon';
import { CANAIS } from '../../constants/canais';
import type { CanalOficial } from '../../types/canais';
import { linkDoCanal } from '../../utils/canais';
import styles from './Canal.module.css';

interface CanalProps {
  canal: CanalOficial;
  rotulo?: string;
}

/** Canal com link (quando houver) e indicação de validação pela SMS. */
export function Canal({ canal, rotulo }: CanalProps) {
  const href = linkDoCanal(canal.tipo, canal.valor);
  const nome = rotulo ?? CANAIS[canal.tipo].rotulo;
  const site = canal.tipo === 'portal' || canal.tipo === 'rede-social';
  return (
    <span className={styles.canal}>
      {site && href ? (
        <a href={href}>{nome}</a>
      ) : (
        <span>
          <strong>{nome}:</strong>{' '}
          {href ? <a href={href}>{canal.valor}</a> : canal.valor}
        </span>
      )}
      {canal.validadoSMS && (
        <span className={styles.validado}>
          <Icon nome="verificado" tamanho="sm" />
          Canal oficial confirmado pela Secretaria
        </span>
      )}
    </span>
  );
}
