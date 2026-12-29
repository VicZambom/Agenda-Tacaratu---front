import { ACOES_LANCAMENTO } from '../../../../constants/agendaAdmin';
import type { RegistroAlteracao } from '../../../../types/agendaAdmin';
import { formatarDataHora } from '../../../../utils/datas';
import styles from '../AgendaAdmin.module.css';

/** Registro das alterações do lançamento, do mais novo ao mais antigo (RF-016). */
export function HistoricoAlteracoes({
  registros,
}: {
  registros: RegistroAlteracao[];
}) {
  return (
    <ol className={styles.historico} reversed>
      {[...registros].reverse().map((r) => (
        <li key={r.id} className={styles.registro}>
          <p className={styles.registroTitulo}>
            <strong>{ACOES_LANCAMENTO[r.acao]}</strong> em{' '}
            {formatarDataHora(r.em)} por {r.por}
          </p>
          {r.detalhe && <p className={styles.registroDetalhe}>{r.detalhe}</p>}
        </li>
      ))}
    </ol>
  );
}
