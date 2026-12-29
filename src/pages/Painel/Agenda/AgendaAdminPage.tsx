import { useEffect, useRef, useState } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { ButtonLink } from '../../../components/Button/ButtonLink';
import { EmptyState } from '../../../components/EmptyState/EmptyState';
import { SelectField } from '../../../components/Form/SelectField';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import { Skeleton } from '../../../components/Skeleton/Skeleton';
import { SITUACOES } from '../../../constants/agendaAdmin';
import { useAuth, usePermissao } from '../../../hooks/useAuth';
import { useConsulta } from '../../../hooks/useConsulta';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import { navegar, useRota } from '../../../routes/navegacao';
import {
  listarEspecialidades,
  listarLancamentos,
} from '../../../services/agendaAdminService';
import { listarUnidadesDiretorio } from '../../../services/diretorioService';
import type {
  FiltrosAgendaAdmin,
  LancamentoAdmin,
  SituacaoLancamento,
} from '../../../types/agendaAdmin';
import { dataCurta } from '../../../utils/diretorio';
import { plural } from '../../../utils/texto';
import { dataLonga, hoje, modalidades, nome } from '../../Agenda/consulta';
import { ModalCancelar } from './components/ModalCancelar';
import { ModalReagendar } from './components/ModalReagendar';
import { SituacaoBadge } from './components/SituacaoBadge';
import styles from './AgendaAdmin.module.css';

const FILTROS_INICIAIS = (): FiltrosAgendaAdmin => ({
  busca: '',
  unidadeId: '',
  situacao: '',
  de: hoje(),
  ate: '',
});

function primeiraMaiuscula(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * T-19 — Gestão da agenda: lista os lançamentos por dia e permite
 * cadastrar, editar, cancelar e reagendar (RF-016 / RF-058 / RF-014).
 */
export function AgendaAdminPage() {
  useTituloPagina('Gestão da agenda');
  const { usuario } = useAuth();
  const podeEditar = usePermissao('agenda', 'editar');
  const location = useRota();

  const [filtros, setFiltros] = useState<FiltrosAgendaAdmin>(FILTROS_INICIAIS);
  const [mensagem, setMensagem] = useState<string | undefined>(
    (location.estado as { mensagem?: string } | null)?.mensagem,
  );
  const [cancelando, setCancelando] = useState<LancamentoAdmin | null>(null);
  const [reagendando, setReagendando] = useState<LancamentoAdmin | null>(null);
  const refMensagem = useRef<HTMLDivElement>(null);

  // Limpa a mensagem do histórico para não reaparecer ao recarregar a página.
  useEffect(() => {
    if (location.estado)
      navegar(`${location.pathname}${location.search}`, { substituir: true });
  }, [location.estado, location.pathname, location.search]);

  const consulta = useConsulta(`agenda-${JSON.stringify(filtros)}`, () =>
    listarLancamentos(filtros),
  );
  const unidades = useConsulta('unidades-diretorio', listarUnidadesDiretorio);
  const especialidades = useConsulta('especialidades', listarEspecialidades);

  const lancamentos = consulta.dados ?? [];
  const dias = [...new Set(lancamentos.map((l) => l.data))];
  const filtrando =
    JSON.stringify(filtros) !== JSON.stringify(FILTROS_INICIAIS());

  const mudar = (campo: keyof FiltrosAgendaAdmin) => (valor: string) =>
    setFiltros((f) => ({ ...f, [campo]: valor }));

  const concluirAcao = (texto: string) => {
    setCancelando(null);
    setReagendando(null);
    setMensagem(texto);
    consulta.recarregar();
    // Espera a janela fechar e devolver o foco; depois leva à mensagem.
    window.setTimeout(() => refMensagem.current?.focus(), 50);
  };

  const responsavel = usuario?.nome ?? 'Equipe';

  return (
    <div className={styles.page}>
      <PageHeader
        sobretitulo="Tela T-19"
        titulo="Gestão da agenda"
        descricao="Lançamentos de atendimento por unidade, especialidade e data. O que você salva aparece na agenda pública."
        acoes={
          podeEditar && (
            <ButtonLink href="/painel/agenda/novo">
              <Icon nome="mais" tamanho="sm" />
              Cadastrar lançamento
            </ButtonLink>
          )
        }
      />

      {mensagem && (
        <Alert ref={refMensagem} tom="sucesso" anuncio="educado">
          {mensagem}
        </Alert>
      )}

      {!podeEditar && (
        <Alert tom="info">
          Você pode ver a agenda, mas não alterar. Alterações exigem a permissão
          “Criar e editar” na Agenda.
        </Alert>
      )}

      <form
        role="search"
        aria-label="Filtrar lançamentos"
        className={styles.filtros}
        onSubmit={(e) => e.preventDefault()}
      >
        <TextField
          id="filtro-busca"
          label="Buscar"
          type="search"
          value={filtros.busca}
          onChange={mudar('busca')}
          dica="Serviço, local ou bairro."
          iconeInicial={<Icon nome="buscar" tamanho="sm" />}
          autoComplete="off"
        />
        <SelectField
          id="filtro-unidade"
          label="Unidade"
          value={filtros.unidadeId}
          onChange={mudar('unidadeId')}
          opcaoVazia="Todas as unidades"
          opcoes={(unidades.dados ?? []).map((u) => ({
            valor: u.id,
            rotulo: u.nome,
          }))}
        />
        <SelectField
          id="filtro-situacao"
          label="Situação"
          value={filtros.situacao}
          onChange={mudar('situacao')}
          opcaoVazia="Todas as situações"
          opcoes={(Object.keys(SITUACOES) as SituacaoLancamento[]).map((s) => ({
            valor: s,
            rotulo: SITUACOES[s].rotulo,
          }))}
        />
        <TextField
          id="filtro-de"
          label="De"
          type="date"
          value={filtros.de}
          onChange={mudar('de')}
        />
        <TextField
          id="filtro-ate"
          label="Até"
          type="date"
          value={filtros.ate}
          onChange={mudar('ate')}
          min={filtros.de || undefined}
          mostrarOpcional
        />
        {filtrando && (
          <div className={styles.limpar}>
            <Button
              variant="ghost"
              onClick={() => {
                setFiltros(FILTROS_INICIAIS());
                document.getElementById('filtro-busca')?.focus();
              }}
            >
              Limpar filtros
            </Button>
          </div>
        )}
      </form>

      {consulta.erro ? (
        <Alert
          tom="erro"
          titulo="Não foi possível carregar a agenda"
          acoes={
            <Button variant="outline" onClick={consulta.recarregar}>
              Tentar de novo
            </Button>
          }
        >
          Verifique a conexão e tente de novo.
        </Alert>
      ) : consulta.carregando && !consulta.dados ? (
        <Skeleton cartoes={3} rotulo="Carregando a agenda" />
      ) : (
        <>
          <p
            className={styles.contagem}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {plural(
              lancamentos.length,
              'lançamento encontrado',
              'lançamentos encontrados',
            )}
            {filtros.de &&
              !filtros.ate &&
              ` a partir de ${dataCurta(filtros.de)}`}
          </p>

          {lancamentos.length === 0 ? (
            <EmptyState
              nivelTitulo="h2"
              icone="agenda"
              titulo="Nenhum lançamento encontrado"
              descricao={
                filtrando
                  ? 'Tente mudar os filtros ou o período.'
                  : 'Ainda não há lançamentos a partir de hoje.'
              }
              acao={
                podeEditar && (
                  <ButtonLink href="/painel/agenda/novo" variant="outline">
                    Cadastrar lançamento
                  </ButtonLink>
                )
              }
            />
          ) : (
            dias.map((dia) => (
              <section
                key={dia}
                className={styles.dia}
                aria-labelledby={`dia-${dia}`}
              >
                <h2 id={`dia-${dia}`} className={styles.diaTitulo}>
                  {primeiraMaiuscula(dataLonga(dia))}
                  {dia === hoje() && <span className={styles.hoje}>Hoje</span>}
                </h2>
                <ul className={styles.lista}>
                  {lancamentos
                    .filter((l) => l.data === dia)
                    .map((l) => (
                      <li key={l.id}>
                        <ItemLancamento
                          lancamento={l}
                          unidade={
                            nome(unidades.dados ?? [], l.unidadeId) ??
                            'Unidade não encontrada'
                          }
                          especialidade={
                            nome(
                              especialidades.dados ?? [],
                              l.especialidadeId,
                            ) ?? ''
                          }
                          podeEditar={podeEditar}
                          onCancelar={() => setCancelando(l)}
                          onReagendar={() => setReagendando(l)}
                        />
                      </li>
                    ))}
                </ul>
              </section>
            ))
          )}
        </>
      )}

      <ModalCancelar
        lancamento={cancelando}
        responsavel={responsavel}
        onFechar={() => setCancelando(null)}
        onCancelado={(l) =>
          concluirAcao(
            `${l.servico} de ${dataCurta(l.data)} às ${l.inicio} foi cancelado. A agenda pública já mostra “Cancelado”.`,
          )
        }
      />
      {reagendando && (
        <ModalReagendar
          key={reagendando.id}
          lancamento={reagendando}
          responsavel={responsavel}
          onFechar={() => setReagendando(null)}
          onReagendado={(l) =>
            concluirAcao(
              `${l.servico} foi reagendado para ${dataCurta(l.data)} às ${l.inicio}.`,
            )
          }
        />
      )}
    </div>
  );
}

interface ItemLancamentoProps {
  lancamento: LancamentoAdmin;
  unidade: string;
  especialidade: string;
  podeEditar: boolean;
  onCancelar: () => void;
  onReagendar: () => void;
}

function ItemLancamento({
  lancamento: l,
  unidade,
  especialidade,
  podeEditar,
  onCancelar,
  onReagendar,
}: ItemLancamentoProps) {
  const ativo = l.situacao === 'disponivel' || l.situacao === 'esgotado';
  const editavel = podeEditar && l.situacao !== 'cancelado';
  const idTitulo = `lancamento-${l.id}`;
  return (
    <article className={styles.item} aria-labelledby={idTitulo}>
      <p className={styles.hora}>
        <Icon nome="relogio" tamanho="sm" />
        <span>{l.inicio}</span>
      </p>
      <div className={styles.itemTexto}>
        <h3 id={idTitulo} className={styles.servico}>
          {l.servico}
        </h3>
        <p className={styles.detalhe}>
          {[unidade, especialidade, nome(modalidades, l.modalidade)]
            .filter(Boolean)
            .join(' • ')}
        </p>
        <p className={styles.detalhe}>
          <Icon nome="local" tamanho="sm" /> {l.local}
        </p>
        <div className={styles.selos}>
          <SituacaoBadge situacao={l.situacao} />
          <span className={styles.vagas}>
            {l.capacidade == null
              ? 'Número de vagas não informado'
              : plural(l.capacidade, 'vaga', 'vagas')}
          </span>
        </div>
        {l.reagendadoDe && (
          <p className={styles.nota}>
            <Icon nome="atualizar" tamanho="sm" />
            Reagendado. Antes: {dataCurta(l.reagendadoDe.data)} às{' '}
            {l.reagendadoDe.inicio}.
          </p>
        )}
        {l.situacao === 'cancelado' && l.motivoCancelamento && (
          <p className={styles.nota}>
            <Icon nome="info" tamanho="sm" />
            Motivo do cancelamento: {l.motivoCancelamento}
          </p>
        )}
      </div>
      <div className={styles.acoes}>
        <ButtonLink
          href={`/painel/agenda/${encodeURIComponent(l.id)}`}
          variant="outline"
        >
          {editavel ? 'Editar' : 'Ver'}
          <span className="sr-only">
            {' '}
            {l.servico} de {dataCurta(l.data)} às {l.inicio}
          </span>
        </ButtonLink>
        {podeEditar && ativo && (
          <>
            <Button variant="ghost" onClick={onReagendar}>
              Reagendar
              <span className="sr-only"> {l.servico}</span>
            </Button>
            <Button variant="ghost" onClick={onCancelar}>
              Cancelar
              <span className="sr-only"> {l.servico}</span>
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
