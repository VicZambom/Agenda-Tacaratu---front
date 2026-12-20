import { Link } from 'react-router-dom';
import { SituacaoLancamentoBadge } from '../../../components/Badge/SituacaoLancamentoBadge';
import { Icon } from '../../../components/Icon/Icon';
import { ROTULOS_MODALIDADE } from '../../../constants/agenda';
import type { LancamentoComUnidade } from '../../../types';
import { formatarHora } from '../../../utils/datas';
import styles from './LancamentoCard.module.css';

export interface LancamentoCardProps {
  lancamento: LancamentoComUnidade;
  /** Query string atual, para o detalhe conseguir voltar à mesma busca. */
  queryString: string;
  nivelTitulo?: 'h3' | 'h4';
  /** Mostra a unidade (escondida quando a lista já está filtrada por unidade). */
  mostrarUnidade?: boolean;
}

/**
 * Cartão de um lançamento da agenda (RF-013 / RF-014).
 * O título é o link principal; o cartão inteiro não é clicável para não criar
 * um link gigante e confuso para o leitor de tela.
 */
export function LancamentoCard({
  lancamento,
  queryString,
  nivelTitulo = 'h4',
  mostrarUnidade = true,
}: LancamentoCardProps) {
  const Titulo = nivelTitulo;
  const indisponivel =
    lancamento.situacao === 'cancelado' || lancamento.situacao === 'encerrado';
  const destino = `/agenda/${lancamento.id}${queryString ? `?${queryString}` : ''}`;

  return (
    <article
      className={`${styles.card} ${indisponivel ? styles.cardMuted : ''} ${
        lancamento.situacao === 'cancelado' ? styles.cardCancelled : ''
      }`.trim()}
    >
      <div className={styles.topRow}>
        <p className={styles.time}>
          <Icon nome="relogio" tamanho="sm" />
          <span>
            <span className="sr-only">Horário: </span>
            {formatarHora(lancamento.horaInicio)} às{' '}
            {formatarHora(lancamento.horaFim)}
          </span>
        </p>
        <SituacaoLancamentoBadge
          situacao={lancamento.situacao}
          vagasDisponiveis={lancamento.vagasDisponiveis}
        />
      </div>

      <Titulo className={styles.title}>
        <Link to={destino} className={styles.titleLink}>
          {lancamento.servico}
        </Link>
      </Titulo>

      <ul className={styles.meta}>
        {mostrarUnidade && (
          <li className={styles.metaItem}>
            <Icon nome="local" tamanho="sm" />
            <span>
              <span className="sr-only">Local: </span>
              {lancamento.unidade.nome}
            </span>
          </li>
        )}
        <li className={styles.metaItem}>
          <Icon nome="prancheta" tamanho="sm" />
          <span>
            <span className="sr-only">Especialidade: </span>
            {lancamento.especialidade}
          </span>
        </li>
        <li className={styles.metaItem}>
          <Icon nome="predio" tamanho="sm" />
          <span>
            <span className="sr-only">Modalidade: </span>
            {ROTULOS_MODALIDADE[lancamento.modalidade]}
          </span>
        </li>
      </ul>

      {lancamento.situacao === 'cancelado' && lancamento.motivoCancelamento && (
        <p className={styles.notice}>
          <strong>Motivo:</strong> {lancamento.motivoCancelamento}
        </p>
      )}

      <Link
        to={destino}
        className={styles.moreLink}
        aria-hidden="true"
        tabIndex={-1}
      >
        Ver documentos e como marcar
        <Icon nome="seta-direita" tamanho="sm" />
      </Link>
    </article>
  );
}
