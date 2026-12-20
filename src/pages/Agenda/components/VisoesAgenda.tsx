import { Link } from 'react-router-dom';
import { Badge } from '../../../components/Badge/Badge';
import { SituacaoLancamentoBadge } from '../../../components/Badge/SituacaoLancamentoBadge';
import type { LancamentoComUnidade } from '../../../types';
import {
  formatarDataLonga,
  formatarDiaCurto,
  formatarHora,
  hojeIso,
  intervaloDeDatas,
  turnoDaHora,
} from '../../../utils/datas';
import { plural } from '../../../utils/texto';
import { LancamentoCard } from './LancamentoCard';
import styles from './VisoesAgenda.module.css';

interface VisaoProps {
  lancamentos: LancamentoComUnidade[];
  queryString: string;
  mostrarUnidade: boolean;
}

function agruparPor<T>(itens: T[], chave: (item: T) => string) {
  return itens.reduce<Map<string, T[]>>((mapa, item) => {
    const k = chave(item);
    mapa.set(k, [...(mapa.get(k) ?? []), item]);
    return mapa;
  }, new Map());
}

function TituloDia({ data, total }: { data: string; total: number }) {
  return (
    <h3 className={styles.dayTitle}>
      <span className={styles.dayName}>{formatarDataLonga(data)}</span>
      {data === hojeIso() && (
        <Badge tom="marca" estilo="solido">
          Hoje
        </Badge>
      )}
      <span className={styles.dayCount}>
        {plural(total, 'atendimento', 'atendimentos')}
      </span>
    </h3>
  );
}

/** Lista agrupada por dia (visão padrão, melhor no celular). */
export function VisaoLista({
  lancamentos,
  queryString,
  mostrarUnidade,
}: VisaoProps) {
  const porDia = agruparPor(lancamentos, (l) => l.data);

  return (
    <div className={styles.stack}>
      {[...porDia.entries()].map(([data, itens]) => (
        <section
          key={data}
          className={styles.daySection}
          aria-label={formatarDataLonga(data)}
        >
          <TituloDia data={data} total={itens.length} />
          <ul className={styles.cardGrid}>
            {itens.map((l) => (
              <li key={l.id}>
                <LancamentoCard
                  lancamento={l}
                  queryString={queryString}
                  mostrarUnidade={mostrarUnidade}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Um dia, separado por turno (manhã / tarde / noite). */
export function VisaoDia({
  lancamentos,
  queryString,
  mostrarUnidade,
}: VisaoProps) {
  const porTurno = agruparPor(lancamentos, (l) => turnoDaHora(l.horaInicio));

  return (
    <div className={styles.stack}>
      {[...porTurno.entries()].map(([turno, itens]) => (
        <section key={turno} className={styles.daySection} aria-label={turno}>
          <h3 className={styles.dayTitle}>
            <span className={styles.dayName}>{turno}</span>
            <span className={styles.dayCount}>
              {plural(itens.length, 'atendimento', 'atendimentos')}
            </span>
          </h3>
          <ul className={styles.cardGrid}>
            {itens.map((l) => (
              <li key={l.id}>
                <LancamentoCard
                  lancamento={l}
                  queryString={queryString}
                  mostrarUnidade={mostrarUnidade}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

interface VisaoSemanaProps extends VisaoProps {
  inicio: string;
  fim: string;
}

/**
 * Calendário semanal. No computador vira uma grade de 7 colunas; no celular
 * os dias ficam um embaixo do outro. A estrutura é de listas com títulos
 * (e não <table>) para ser simples de navegar com leitor de tela.
 */
export function VisaoSemana({
  lancamentos,
  queryString,
  mostrarUnidade,
  inicio,
  fim,
}: VisaoSemanaProps) {
  const porDia = agruparPor(lancamentos, (l) => l.data);
  const hoje = hojeIso();

  return (
    <ol className={styles.week}>
      {intervaloDeDatas(inicio, fim).map((data) => {
        const itens = porDia.get(data) ?? [];
        const { diaSemana, diaMes } = formatarDiaCurto(data);
        const ehHoje = data === hoje;

        return (
          <li
            key={data}
            className={`${styles.weekDay} ${ehHoje ? styles.weekDayToday : ''}`.trim()}
            aria-current={ehHoje ? 'date' : undefined}
          >
            <h3 className={styles.weekDayTitle}>
              <span className="sr-only">{formatarDataLonga(data)}</span>
              <span aria-hidden="true" className={styles.weekDayName}>
                {diaSemana.replace('.', '')}
              </span>
              <span aria-hidden="true" className={styles.weekDayDate}>
                {diaMes}
              </span>
              {ehHoje && <span className={styles.todayTag}>Hoje</span>}
            </h3>

            {itens.length === 0 ? (
              <p className={styles.weekEmpty}>Sem atendimentos</p>
            ) : (
              <ul className={styles.weekList}>
                {itens.map((l) => (
                  <li key={l.id}>
                    <Link
                      to={`/agenda/${l.id}${queryString ? `?${queryString}` : ''}`}
                      className={`${styles.weekItem} ${styles[`weekItem-${l.situacao}`] ?? ''}`.trim()}
                    >
                      <span className={styles.weekItemTime}>
                        {formatarHora(l.horaInicio)}–{formatarHora(l.horaFim)}
                      </span>
                      <span className={styles.weekItemTitle}>{l.servico}</span>
                      {mostrarUnidade && (
                        <span className={styles.weekItemUnit}>
                          {l.unidade.nome}
                        </span>
                      )}
                      <SituacaoLancamentoBadge situacao={l.situacao} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}
