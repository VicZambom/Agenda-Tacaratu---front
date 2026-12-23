import { ButtonLink } from '../../components/Button/ButtonLink';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import styles from './Painel.module.css';

export interface EmConstrucaoPageProps {
  titulo: string;
  /** Código da tela na especificação (ex.: "T-19"). */
  tela: string;
}

/** Reserva a rota dos módulos que ainda serão construídos pela equipe. */
export function EmConstrucaoPage({ titulo, tela }: EmConstrucaoPageProps) {
  useTituloPagina(titulo);
  return (
    <div className={styles.page}>
      <PageHeader sobretitulo={`Tela ${tela}`} titulo={titulo} />
      <EmptyState
        icone="engrenagem"
        titulo="Esta área está em construção"
        descricao={`A tela ${tela} da especificação ainda será desenvolvida. A rota e a permissão de acesso já estão prontas.`}
        acao={
          <ButtonLink href="/painel" variant="outline">
            Voltar ao início do painel
          </ButtonLink>
        }
      />
    </div>
  );
}
