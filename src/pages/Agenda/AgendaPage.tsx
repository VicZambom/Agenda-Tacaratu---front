import { Alert } from '../../components/Alert/Alert';
import { Breadcrumb } from '../../components/Breadcrumb/Breadcrumb';
import { Button } from '../../components/Button/Button';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { Icon } from '../../components/Icon/Icon';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { useConsulta } from '../../hooks/useConsulta';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import {
  listarLancamentos,
  listarOpcoesFiltro,
} from '../../services/agendaService';
import { formatarPeriodo } from '../../utils/datas';
import { plural } from '../../utils/texto';
import styles from './AgendaPage.module.css';
import { BarraPeriodo } from './components/BarraPeriodo';
import { FiltrosAgendaPainel } from './components/FiltrosAgendaPainel';
import { VisaoDia, VisaoLista, VisaoSemana } from './components/VisoesAgenda';
import { useFiltrosAgenda } from './useFiltrosAgenda';

/**
 * T-04 — Agenda de serviços (RF-012, RF-013, RF-014, RF-017, RF-019).
 * Consulta pública, sem login (RF-002). Mostra lista ou calendário por dia e
 * semana, com filtros por data, unidade, especialidade e modalidade.
 */
export function AgendaPage() {
  useTituloPagina('Agenda de serviços');
  const filtros = useFiltrosAgenda();

  const opcoes = useConsulta('opcoes-agenda', listarOpcoesFiltro);
  const consulta = useConsulta(JSON.stringify(filtros.filtros), () =>
    listarLancamentos(filtros.filtros),
  );

  const lancamentos = consulta.dados ?? [];
  const primeiraCarga = consulta.carregando && !consulta.dados;
  const textoPeriodo = formatarPeriodo(
    filtros.periodo.inicio,
    filtros.periodo.fim,
  );
  const propsVisao = {
    lancamentos,
    queryString: filtros.queryString,
    mostrarUnidade: !filtros.unidadeId,
  };

  return (
    <div className={styles.container}>
      <Breadcrumb
        itens={[
          { rotulo: 'Início', para: '/' },
          { rotulo: 'Agenda de serviços' },
        ]}
      />

      <PageHeader
        sobretitulo="Agenda de serviços · Tacaratu — PE"
        titulo="Agenda de atendimentos nos postos de saúde"
        descricao="Veja os dias, horários e vagas dos atendimentos. Você não precisa criar conta para consultar."
        acoes={
          <span data-print="ocultar">
            <Button
              variant="outline"
              icone={<Icon nome="imprimir" />}
              onClick={() => window.print()}
            >
              Imprimir ou salvar em PDF
            </Button>
          </span>
        }
      />

      {/* RF-015 / RES-05: a plataforma orienta, não reserva vaga. */}
      <Alert tom="info" titulo="A agenda serve para orientar">
        A vaga só é garantida pelo <strong>canal oficial da unidade</strong>.
        Abra um atendimento para ver o telefone, WhatsApp ou o horário da
        recepção.
      </Alert>

      <FiltrosAgendaPainel filtros={filtros} opcoes={opcoes.dados} />

      <section aria-labelledby="titulo-periodo" className={styles.results}>
        <BarraPeriodo filtros={filtros} idTitulo="titulo-periodo" />

        {/* Região viva: anuncia a quantidade sempre que a busca termina. */}
        <p className={styles.count} role="status" aria-live="polite">
          {consulta.carregando
            ? 'Buscando atendimentos…'
            : consulta.erro
              ? ''
              : `${plural(lancamentos.length, 'atendimento encontrado', 'atendimentos encontrados')} — ${textoPeriodo}`}
        </p>

        {primeiraCarga ? (
          <Skeleton cartoes={3} rotulo="Carregando a agenda" />
        ) : consulta.erro ? (
          <Alert
            tom="erro"
            titulo="Não foi possível carregar a agenda"
            anuncio="assertivo"
            acoes={
              <Button
                variant="outline"
                tamanho="sm"
                onClick={consulta.recarregar}
              >
                Tentar de novo
              </Button>
            }
          >
            Confira sua conexão com a internet e tente de novo.
          </Alert>
        ) : lancamentos.length === 0 && filtros.visualizacao !== 'semana' ? (
          <EmptyState
            titulo="Sem atendimentos"
            descricao={
              filtros.totalFiltrosAtivos > 0
                ? 'Não há atendimentos para estes filtros neste período. Tente outra data ou limpe os filtros.'
                : 'Não há atendimentos neste período. Tente outra data.'
            }
            acao={
              filtros.totalFiltrosAtivos > 0 ? (
                <Button variant="outline" onClick={filtros.limparFiltros}>
                  Limpar filtros
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => filtros.deslocarPeriodo(1)}
                >
                  Ver o próximo período
                </Button>
              )
            }
          />
        ) : (
          <div
            className={`${styles.view} ${consulta.carregando ? styles.viewUpdating : ''}`.trim()}
            aria-busy={consulta.carregando}
          >
            {filtros.visualizacao === 'semana' ? (
              <VisaoSemana
                {...propsVisao}
                inicio={filtros.periodo.inicio}
                fim={filtros.periodo.fim}
              />
            ) : filtros.visualizacao === 'dia' ? (
              <VisaoDia {...propsVisao} />
            ) : (
              <VisaoLista {...propsVisao} />
            )}
          </div>
        )}
      </section>
    </div>
  );
}
