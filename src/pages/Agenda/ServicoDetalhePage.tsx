import { useParams, useSearchParams } from 'react-router-dom';
import { Alert } from '../../components/Alert/Alert';
import { SituacaoLancamentoBadge } from '../../components/Badge/SituacaoLancamentoBadge';
import { Breadcrumb } from '../../components/Breadcrumb/Breadcrumb';
import { ButtonLink } from '../../components/Button/ButtonLink';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Icon, type NomeIcone } from '../../components/Icon/Icon';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { ROTULOS_MODALIDADE, ROTULOS_SITUACAO } from '../../constants/agenda';
import { useConsulta } from '../../hooks/useConsulta';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import {
  buscarLancamento,
  registrarEncaminhamentoCanal,
} from '../../services/agendaService';
import type { CanalOficial, LancamentoComUnidade } from '../../types';
import {
  formatarDataHora,
  formatarDataLonga,
  formatarHora,
} from '../../utils/datas';
import styles from './ServicoDetalhePage.module.css';

const ICONE_CANAL: Record<CanalOficial['tipo'], NomeIcone> = {
  telefone: 'telefone',
  whatsapp: 'mensagem',
  presencial: 'predio',
  site: 'externo',
};

const ACAO_CANAL: Record<CanalOficial['tipo'], string> = {
  telefone: 'Ligar para a unidade',
  whatsapp: 'Falar pelo WhatsApp',
  presencial: 'Ir até a unidade',
  site: 'Abrir site oficial',
};

/**
 * T-05 — Detalhe do serviço (RF-013): descrição, local, horário,
 * documentação, público e situação das vagas. Indica o canal oficial para
 * marcar (RF-015 / RF-087) e mostra responsável e atualização (RF-008).
 */
export function ServicoDetalhePage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const voltarPara = `/agenda${params.toString() ? `?${params.toString()}` : ''}`;
  const consulta = useConsulta(`lancamento-${id}`, () => buscarLancamento(id));
  const lancamento = consulta.dados;

  useTituloPagina(lancamento ? lancamento.servico : 'Detalhe do atendimento');

  const trilha = [
    { rotulo: 'Início', para: '/' },
    { rotulo: 'Agenda de serviços', para: voltarPara },
    { rotulo: lancamento?.servico ?? 'Atendimento' },
  ];

  return (
    <div className={styles.container}>
      <Breadcrumb itens={trilha} />

      {consulta.carregando ? (
        <Skeleton cartoes={2} rotulo="Carregando o atendimento" />
      ) : consulta.erro ? (
        <Alert
          tom="erro"
          titulo="Não foi possível carregar este atendimento"
          anuncio="assertivo"
        >
          Confira sua conexão e tente de novo.
        </Alert>
      ) : !lancamento ? (
        <EmptyState
          nivelTitulo="h2"
          titulo="Atendimento não encontrado"
          descricao="Ele pode ter sido removido da agenda. Volte para ver os atendimentos disponíveis."
          acao={<ButtonLink to={voltarPara}>Voltar para a agenda</ButtonLink>}
        />
      ) : (
        <Detalhe lancamento={lancamento} voltarPara={voltarPara} />
      )}
    </div>
  );
}

function Detalhe({
  lancamento,
  voltarPara,
}: {
  lancamento: LancamentoComUnidade;
  voltarPara: string;
}) {
  const { unidade } = lancamento;
  const canal = unidade.canalOficial;
  const indisponivel =
    lancamento.situacao === 'cancelado' || lancamento.situacao === 'encerrado';

  return (
    <article className={styles.article} aria-labelledby="titulo-servico">
      <header className={styles.header}>
        <p className={styles.overline}>{lancamento.especialidade}</p>
        <h1 id="titulo-servico" className={styles.title}>
          {lancamento.servico}
        </h1>
        <div className={styles.headerMeta}>
          <SituacaoLancamentoBadge
            situacao={lancamento.situacao}
            vagasDisponiveis={lancamento.vagasDisponiveis}
          />
          <p className={styles.when}>
            <Icon nome="agenda" />
            <span>
              {formatarDataLonga(lancamento.data)}, das{' '}
              {formatarHora(lancamento.horaInicio)} às{' '}
              {formatarHora(lancamento.horaFim)}
            </span>
          </p>
        </div>
        <p className={styles.description}>{lancamento.descricao}</p>
      </header>

      {lancamento.situacao === 'cancelado' && (
        <Alert tom="erro" titulo="Este atendimento foi cancelado">
          {lancamento.motivoCancelamento ??
            ROTULOS_SITUACAO.cancelado.descricao}
        </Alert>
      )}
      {lancamento.situacao === 'encerrado' && (
        <Alert tom="aviso" titulo="Este atendimento já aconteceu">
          Veja na agenda as próximas datas deste serviço.
        </Alert>
      )}
      {lancamento.situacao === 'esgotado' && (
        <Alert tom="aviso" titulo="As vagas deste dia acabaram">
          Fale com a unidade pelo canal oficial para saber da próxima data ou de
          lista de espera.
        </Alert>
      )}

      <div className={styles.layout}>
        <div className={styles.mainColumn}>
          <section className={styles.block} aria-labelledby="titulo-levar">
            <h2 id="titulo-levar" className={styles.blockTitle}>
              <Icon nome="documento" />O que levar
            </h2>
            <ul className={styles.checkList}>
              {lancamento.documentacao.map((doc) => (
                <li key={doc}>
                  <Icon nome="verificado" tamanho="sm" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.block} aria-labelledby="titulo-quem">
            <h2 id="titulo-quem" className={styles.blockTitle}>
              <Icon nome="pessoas" />
              Quem pode ser atendido
            </h2>
            <p className={styles.blockText}>{lancamento.publicoAtendido}</p>
          </section>

          <section className={styles.block} aria-labelledby="titulo-onde">
            <h2 id="titulo-onde" className={styles.blockTitle}>
              <Icon nome="local" />
              Onde
            </h2>
            <dl className={styles.details}>
              <div>
                <dt>Unidade</dt>
                <dd>{unidade.nome}</dd>
              </div>
              <div>
                <dt>Endereço</dt>
                <dd>{unidade.endereco}</dd>
              </div>
              <div>
                <dt>Tipo de atendimento</dt>
                <dd>{ROTULOS_MODALIDADE[lancamento.modalidade]}</dd>
              </div>
              <div>
                <dt>Vagas</dt>
                <dd>
                  {lancamento.situacao === 'vagas-disponiveis'
                    ? `${lancamento.vagasDisponiveis} de ${lancamento.vagasTotal} vagas livres`
                    : ROTULOS_SITUACAO[lancamento.situacao].rotulo}
                </dd>
              </div>
            </dl>
            {lancamento.observacao && (
              <p className={styles.note}>{lancamento.observacao}</p>
            )}
          </section>
        </div>

        <aside className={styles.sideColumn} aria-labelledby="titulo-marcar">
          <section className={styles.channelCard}>
            <p className={styles.channelOverline}>Canal oficial</p>
            <h2 id="titulo-marcar" className={styles.channelTitle}>
              Como marcar
            </h2>
            <p className={styles.channelText}>
              {indisponivel
                ? 'Para saber das próximas datas, fale com a unidade:'
                : 'Para garantir sua vaga, fale direto com a unidade:'}
            </p>
            <p className={styles.channelValue}>
              <Icon nome={ICONE_CANAL[canal.tipo]} />
              <span>
                <span className={styles.channelLabel}>{canal.rotulo}</span>
                <strong>{canal.valor}</strong>
              </span>
            </p>
            {canal.href && (
              <ButtonLink
                to={canal.href}
                fullWidth
                icone={<Icon nome={ICONE_CANAL[canal.tipo]} />}
                onClick={() =>
                  void registrarEncaminhamentoCanal(lancamento.id, canal.tipo)
                }
              >
                {ACAO_CANAL[canal.tipo]}
              </ButtonLink>
            )}
            <p className={styles.channelDisclaimer}>
              Este site não reserva vagas. Ele mostra a agenda e indica o canal
              oficial da unidade.
            </p>
          </section>

          <ButtonLink
            to={voltarPara}
            variant="outline"
            fullWidth
            icone={<Icon nome="voltar" />}
          >
            Voltar para a agenda
          </ButtonLink>
        </aside>
      </div>

      {/* RF-008: responsável e data da última atualização */}
      <footer className={styles.footer}>
        <p>
          <strong>Informação de:</strong> {lancamento.responsavel}
        </p>
        <p>
          <strong>Atualizada em:</strong>{' '}
          {formatarDataHora(lancamento.atualizadoEm)}
        </p>
      </footer>
    </article>
  );
}
