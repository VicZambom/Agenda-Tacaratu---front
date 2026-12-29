import { useRef, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Breadcrumb } from '../../../components/Breadcrumb/Breadcrumb';
import { Button } from '../../../components/Button/Button';
import { ButtonLink } from '../../../components/Button/ButtonLink';
import { EmptyState } from '../../../components/EmptyState/EmptyState';
import formStyles from '../../../components/Form/Form.module.css';
import { SelectField } from '../../../components/Form/SelectField';
import { TextAreaField } from '../../../components/Form/TextAreaField';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import { Skeleton } from '../../../components/Skeleton/Skeleton';
import { CANAIS_AGENDAMENTO, SITUACOES } from '../../../constants/agendaAdmin';
import { useAuth, usePermissao } from '../../../hooks/useAuth';
import { useConsulta } from '../../../hooks/useConsulta';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import { navegar } from '../../../routes/navegacao';
import {
  buscarLancamento,
  listarEspecialidades,
  salvarLancamento,
  validarLancamento,
  valorDoCanalNoFormulario,
  type ErrosLancamento,
} from '../../../services/agendaAdminService';
import { listarUnidadesDiretorio } from '../../../services/diretorioService';
import { ErroServico, mensagemDoErro } from '../../../services/erros';
import type {
  DadosLancamento,
  LancamentoAdmin,
  TipoCanalAgendamento,
} from '../../../types/agendaAdmin';
import type { UnidadeDiretorio } from '../../../types/diretorio';
import { formatarDataHora } from '../../../utils/datas';
import { dataCurta } from '../../../utils/diretorio';
import { hoje, modalidades, type Opcao } from '../../Agenda/consulta';
import styles from './AgendaAdmin.module.css';
import { HistoricoAlteracoes } from './components/HistoricoAlteracoes';
import { SituacaoBadge } from './components/SituacaoBadge';

/**
 * T-19 — Cadastro e edição de lançamento: unidade e serviço do diretório,
 * data, local, situação das vagas (RF-014), informações ao cidadão (RF-013)
 * e canal oficial de agendamento (RF-015). Cada alteração vai para o
 * histórico do lançamento (RF-016).
 */
export function LancamentoFormPage({ id }: { id?: string }) {
  const edicao = Boolean(id);
  const consulta = useConsulta(`lancamento-${id ?? 'novo'}`, () =>
    id ? buscarLancamento(id) : Promise.resolve(null),
  );
  const unidades = useConsulta('unidades-diretorio', listarUnidadesDiretorio);
  const especialidades = useConsulta('especialidades', listarEspecialidades);
  useTituloPagina(
    edicao
      ? `Editar ${consulta.dados?.servico ?? 'lançamento'}`
      : 'Cadastrar lançamento',
  );

  if (
    (edicao && consulta.carregando) ||
    (unidades.carregando && !unidades.dados) ||
    (especialidades.carregando && !especialidades.dados)
  ) {
    return <Skeleton cartoes={3} rotulo="Carregando o lançamento" />;
  }

  if (edicao && !consulta.dados) {
    return (
      <EmptyState
        nivelTitulo="h2"
        icone="agenda"
        titulo="Lançamento não encontrado"
        descricao="Ele pode ter sido removido. Volte para a agenda."
        acao={
          <ButtonLink href="/painel/agenda">Voltar para a agenda</ButtonLink>
        }
      />
    );
  }

  return (
    <FormularioLancamento
      inicial={consulta.dados ?? null}
      unidades={unidades.dados ?? []}
      especialidades={especialidades.dados ?? []}
    />
  );
}

function dadosIniciais(
  l: LancamentoAdmin | null,
  unidades: UnidadeDiretorio[],
): DadosLancamento {
  if (!l) {
    return {
      unidadeId: '',
      especialidadeId: '',
      servico: '',
      data: hoje(),
      inicio: '08:00',
      modalidade: 'presencial',
      local: '',
      bairro: '',
      capacidade: '',
      situacao: 'disponivel',
      descricao: '',
      publico: '',
      documentos: ['Documento com foto', 'Cartão do SUS, se tiver'],
      canalTipo: 'presencial',
      canalValor: 'Procure a recepção da unidade.',
      canalValidado: true,
    };
  }
  const unidade = unidades.find((u) => u.id === l.unidadeId);
  return {
    unidadeId: l.unidadeId,
    especialidadeId: l.especialidadeId,
    servico: l.servico,
    data: l.data,
    inicio: l.inicio,
    modalidade: l.modalidade,
    local: l.local,
    bairro: l.bairro ?? unidade?.bairro ?? '',
    capacidade: l.capacidade == null ? '' : String(l.capacidade),
    situacao: l.situacao === 'cancelado' ? 'disponivel' : l.situacao,
    descricao: l.descricao ?? '',
    publico: l.publico ?? '',
    documentos: l.documentos ?? [],
    canalTipo: (l.canal?.tipo as TipoCanalAgendamento) ?? 'presencial',
    canalValor: valorDoCanalNoFormulario(l.canal),
    canalValidado: l.canal?.validadoSMS ?? false,
  };
}

function enderecoDa(unidade?: UnidadeDiretorio) {
  return unidade
    ? [unidade.endereco, unidade.bairro, unidade.localidade]
        .filter(Boolean)
        .join(', ')
    : '';
}

interface FormularioLancamentoProps {
  inicial: LancamentoAdmin | null;
  unidades: UnidadeDiretorio[];
  especialidades: Opcao[];
}

function FormularioLancamento({
  inicial,
  unidades,
  especialidades,
}: FormularioLancamentoProps) {
  const { usuario } = useAuth();
  const podeEditar = usePermissao('agenda', 'editar');
  const edicao = inicial !== null;
  const cancelado = inicial?.situacao === 'cancelado';
  const somenteLeitura = !podeEditar || cancelado;

  const [dados, setDados] = useState<DadosLancamento>(() =>
    dadosIniciais(inicial, unidades),
  );
  const [documentosTexto, setDocumentosTexto] = useState(
    dados.documentos.join('\n'),
  );
  const [erros, setErros] = useState<ErrosLancamento>({});
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState('');
  const refResumo = useRef<HTMLDivElement>(null);

  const unidade = unidades.find((u) => u.id === dados.unidadeId);
  const servicosDaUnidade = unidade?.servicos ?? [];
  const opcoesServico = [
    ...servicosDaUnidade,
    // Mantém o serviço atual mesmo que tenha saído do diretório.
    ...(dados.servico && !servicosDaUnidade.includes(dados.servico)
      ? [dados.servico]
      : []),
  ];

  const campo =
    <K extends keyof DadosLancamento>(nome: K) =>
    (valor: DadosLancamento[K]) =>
      setDados((d) => ({ ...d, [nome]: valor }));

  const mudarUnidade = (novaId: string) => {
    const nova = unidades.find((u) => u.id === novaId);
    setDados((d) => {
      const anterior = unidades.find((u) => u.id === d.unidadeId);
      const localEraDaUnidade = !d.local || d.local === enderecoDa(anterior);
      return {
        ...d,
        unidadeId: novaId,
        servico: nova?.servicos.includes(d.servico) ? d.servico : '',
        local: localEraDaUnidade ? enderecoDa(nova) : d.local,
        bairro:
          localEraDaUnidade || !d.bairro ? (nova?.bairro ?? '') : d.bairro,
      };
    });
    if (nova)
      setAviso(
        `Local preenchido com o endereço de ${nova.nome}. ${nova.servicos.length} serviços disponíveis.`,
      );
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setErroEnvio(undefined);
    const completos: DadosLancamento = {
      ...dados,
      documentos: documentosTexto
        .split('\n')
        .map((d) => d.trim())
        .filter(Boolean),
    };
    const novosErros = validarLancamento(completos, {
      idAtual: inicial?.id,
      dataOriginal: inicial?.data,
    });
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      window.setTimeout(() => refResumo.current?.focus(), 0);
      return;
    }
    setEnviando(true);
    try {
      const salvo = await salvarLancamento(
        inicial?.id ?? null,
        completos,
        usuario?.nome ?? 'Equipe',
      );
      navegar('/painel/agenda', {
        estado: {
          mensagem: edicao
            ? `Alterações de ${salvo.servico} (${dataCurta(salvo.data)} às ${salvo.inicio}) salvas.`
            : `${salvo.servico} cadastrado para ${dataCurta(salvo.data)} às ${salvo.inicio}. Já aparece na agenda pública.`,
        },
      });
    } catch (erro) {
      const doServidor =
        erro instanceof ErroServico
          ? (erro.detalhes?.erros as ErrosLancamento | undefined)
          : undefined;
      if (doServidor) {
        setErros(doServidor);
        window.setTimeout(() => refResumo.current?.focus(), 0);
      } else {
        setErroEnvio(
          mensagemDoErro(erro, 'Não foi possível salvar. Tente de novo.'),
        );
      }
    } finally {
      setEnviando(false);
    }
  };

  const listaErros = Object.entries(erros);
  const canal = CANAIS_AGENDAMENTO[dados.canalTipo];

  return (
    <div className={styles.page}>
      <Breadcrumb
        itens={[
          { rotulo: 'Painel', para: '/painel' },
          { rotulo: 'Gestão da agenda', para: '/painel/agenda' },
          { rotulo: edicao ? 'Editar lançamento' : 'Cadastrar lançamento' },
        ]}
      />

      <PageHeader
        sobretitulo={edicao ? 'Editar lançamento' : 'Novo lançamento'}
        titulo={
          edicao
            ? `${inicial.servico} — ${dataCurta(inicial.data)} às ${inicial.inicio}`
            : 'Cadastrar lançamento'
        }
        descricao="O lançamento aparece na agenda pública. A agenda é uma orientação: a vaga é confirmada pelo canal oficial de agendamento."
      />

      {inicial && (
        <div className={styles.selos}>
          <SituacaoBadge situacao={inicial.situacao} />
          {inicial.atualizadoEm && (
            <p className={styles.meta}>
              <Icon nome="relogio" tamanho="sm" />
              Atualizado em {formatarDataHora(inicial.atualizadoEm)}
            </p>
          )}
        </div>
      )}

      {cancelado && (
        <Alert tom="aviso" titulo="Lançamento cancelado">
          Lançamentos cancelados não podem ser editados.
          {inicial?.motivoCancelamento &&
            ` Motivo: ${inicial.motivoCancelamento}`}
        </Alert>
      )}

      {!podeEditar && (
        <Alert tom="info">
          Você pode ver este lançamento, mas não alterar. Alterações exigem a
          permissão “Criar e editar” na Agenda.
        </Alert>
      )}

      {listaErros.length > 0 && (
        <Alert
          ref={refResumo}
          tom="erro"
          titulo="Corrija os itens abaixo para salvar"
        >
          <ul>
            {listaErros.map(([idCampo, mensagem]) => (
              <li key={idCampo}>
                <a href={`#${idCampo}`}>{mensagem}</a>
              </li>
            ))}
          </ul>
        </Alert>
      )}

      {erroEnvio && (
        <Alert tom="erro" anuncio="assertivo">
          {erroEnvio}
        </Alert>
      )}

      <form
        className={styles.form}
        onSubmit={enviar}
        noValidate
        aria-label="Dados do lançamento"
      >
        <section className={styles.card} aria-labelledby="titulo-servico">
          <div>
            <h2 id="titulo-servico" className={styles.cardTitle}>
              Unidade e serviço
            </h2>
            <p className={styles.cardHint}>
              Os serviços vêm do cadastro da unidade no Diretório.
            </p>
          </div>
          <div className={styles.duasColunas}>
            <SelectField
              id="lc-unidade"
              label="Unidade de saúde"
              value={dados.unidadeId}
              onChange={mudarUnidade}
              opcaoVazia="Escolha a unidade"
              opcoes={unidades.map((u) => ({ valor: u.id, rotulo: u.nome }))}
              erro={erros['lc-unidade']}
              obrigatorio
              disabled={somenteLeitura}
            />
            <SelectField
              id="lc-especialidade"
              label="Especialidade"
              value={dados.especialidadeId}
              onChange={campo('especialidadeId')}
              opcaoVazia="Escolha a especialidade"
              opcoes={especialidades.map((e) => ({
                valor: e.id,
                rotulo: e.nome,
              }))}
              erro={erros['lc-especialidade']}
              obrigatorio
              disabled={somenteLeitura}
            />
          </div>
          <SelectField
            id="lc-servico"
            label="Serviço"
            value={dados.servico}
            onChange={campo('servico')}
            opcaoVazia={
              unidade ? 'Escolha o serviço' : 'Escolha primeiro a unidade'
            }
            opcoes={opcoesServico.map((s) => ({ valor: s, rotulo: s }))}
            dica={
              unidade && servicosDaUnidade.length === 0 ? (
                <>
                  Esta unidade ainda não tem serviços.{' '}
                  <a
                    href={`/painel/diretorio/${encodeURIComponent(unidade.id)}`}
                  >
                    Cadastre os serviços no Diretório
                  </a>
                  .
                </>
              ) : undefined
            }
            erro={erros['lc-servico']}
            obrigatorio
            disabled={somenteLeitura || !unidade}
          />
          <p className="sr-only" role="status" aria-live="polite">
            {aviso}
          </p>
        </section>

        <section className={styles.card} aria-labelledby="titulo-quando">
          <h2 id="titulo-quando" className={styles.cardTitle}>
            Data e local
          </h2>
          <div className={styles.tresColunas}>
            <TextField
              id="lc-data"
              label="Data"
              type="date"
              value={dados.data}
              onChange={campo('data')}
              min={edicao ? undefined : hoje()}
              erro={erros['lc-data']}
              obrigatorio
              disabled={somenteLeitura}
            />
            <TextField
              id="lc-inicio"
              label="Horário de início"
              type="time"
              value={dados.inicio}
              onChange={campo('inicio')}
              erro={erros['lc-inicio']}
              obrigatorio
              disabled={somenteLeitura}
            />
            <SelectField
              id="lc-modalidade"
              label="Onde acontece"
              value={dados.modalidade}
              onChange={campo('modalidade')}
              opcoes={modalidades.map((m) => ({ valor: m.id, rotulo: m.nome }))}
              erro={erros['lc-modalidade']}
              obrigatorio
              disabled={somenteLeitura}
            />
          </div>
          <div className={styles.duasColunas}>
            <TextField
              id="lc-local"
              label="Local"
              value={dados.local}
              onChange={campo('local')}
              dica={
                dados.modalidade === 'volante'
                  ? 'Na comunidade: escola, salão ou associação, com o endereço.'
                  : 'Preenchido com o endereço da unidade. Altere se precisar.'
              }
              erro={erros['lc-local']}
              obrigatorio
              autoComplete="off"
              disabled={somenteLeitura}
            />
            <TextField
              id="lc-bairro"
              label="Bairro ou comunidade"
              value={dados.bairro}
              onChange={campo('bairro')}
              dica="Usado no filtro por bairro da agenda pública."
              mostrarOpcional
              autoComplete="off"
              disabled={somenteLeitura}
            />
          </div>
        </section>

        <section className={styles.card} aria-labelledby="titulo-vagas">
          <div>
            <h2 id="titulo-vagas" className={styles.cardTitle}>
              Situação das vagas
            </h2>
            <p className={styles.cardHint}>
              Para cancelar ou mudar a data, use “Cancelar” ou “Reagendar” na
              lista da agenda: assim o motivo fica registrado.
            </p>
          </div>
          <div className={styles.duasColunas}>
            <TextField
              id="lc-capacidade"
              label="Número de vagas"
              value={dados.capacidade}
              onChange={campo('capacidade')}
              inputMode="numeric"
              dica="Deixe vazio se não houver limite definido."
              erro={erros['lc-capacidade']}
              mostrarOpcional
              autoComplete="off"
              disabled={somenteLeitura}
            />
            <SelectField
              id="lc-situacao"
              label="Situação"
              value={dados.situacao}
              onChange={(v) =>
                campo('situacao')(v as DadosLancamento['situacao'])
              }
              opcoes={(['disponivel', 'esgotado', 'encerrado'] as const).map(
                (s) => ({ valor: s, rotulo: SITUACOES[s].rotulo }),
              )}
              dica="Mude para “Vagas esgotadas” quando as vagas acabarem."
              disabled={somenteLeitura}
            />
          </div>
        </section>

        <section className={styles.card} aria-labelledby="titulo-cidadao">
          <div>
            <h2 id="titulo-cidadao" className={styles.cardTitle}>
              Informações para o cidadão
            </h2>
            <p className={styles.cardHint}>
              Aparecem no detalhe do atendimento na agenda pública.
            </p>
          </div>
          <TextAreaField
            id="lc-descricao"
            label="Descrição"
            value={dados.descricao}
            onChange={campo('descricao')}
            dica="Em linguagem simples: o que acontece no atendimento."
            mostrarOpcional
            maxLength={400}
            disabled={somenteLeitura}
          />
          <TextField
            id="lc-publico"
            label="Público atendido"
            value={dados.publico}
            onChange={campo('publico')}
            dica="Exemplo: Crianças e adultos."
            mostrarOpcional
            autoComplete="off"
            disabled={somenteLeitura}
          />
          <TextAreaField
            id="lc-documentos"
            label="Documentos necessários"
            value={documentosTexto}
            onChange={setDocumentosTexto}
            dica="Um documento por linha."
            mostrarOpcional
            linhas={3}
            disabled={somenteLeitura}
          />
        </section>

        <section className={styles.card} aria-labelledby="titulo-canal">
          <div>
            <h2 id="titulo-canal" className={styles.cardTitle}>
              Canal oficial de agendamento
            </h2>
            <p className={styles.cardHint}>
              Onde a pessoa confirma a vaga. Só canais confirmados pela
              Secretaria aparecem na agenda pública.
            </p>
          </div>
          <div className={styles.duasColunas}>
            <SelectField
              id="lc-canal-tipo"
              label="Tipo de canal"
              value={dados.canalTipo}
              onChange={(v) => campo('canalTipo')(v as TipoCanalAgendamento)}
              opcoes={(
                Object.keys(CANAIS_AGENDAMENTO) as TipoCanalAgendamento[]
              ).map((t) => ({
                valor: t,
                rotulo: CANAIS_AGENDAMENTO[t].rotulo,
              }))}
              disabled={somenteLeitura}
            />
            <TextField
              id="lc-canal-valor"
              label={
                dados.canalTipo === 'presencial' ? 'Orientação' : 'Contato'
              }
              type={
                dados.canalTipo === 'telefone' || dados.canalTipo === 'whatsapp'
                  ? 'tel'
                  : 'text'
              }
              value={dados.canalValor}
              onChange={campo('canalValor')}
              dica={canal.dica}
              erro={erros['lc-canal-valor']}
              obrigatorio
              autoComplete="off"
              disabled={somenteLeitura}
            />
          </div>
          <label className={formStyles.checkbox}>
            <input
              type="checkbox"
              checked={dados.canalValidado}
              onChange={(e) => campo('canalValidado')(e.target.checked)}
              disabled={somenteLeitura}
            />
            Canal confirmado pela Secretaria de Saúde
          </label>
        </section>

        {!somenteLeitura && (
          <div className={styles.formActions}>
            <Button
              type="submit"
              carregando={enviando}
              textoCarregando="Salvando"
            >
              {edicao ? 'Salvar alterações' : 'Cadastrar lançamento'}
            </Button>
            <a href="/painel/agenda" className={styles.cancelar}>
              Voltar sem salvar
            </a>
          </div>
        )}
      </form>

      {inicial && (
        <section className={styles.card} aria-labelledby="titulo-historico">
          <div>
            <h2 id="titulo-historico" className={styles.cardTitle}>
              Histórico de alterações
            </h2>
            <p className={styles.cardHint}>
              Quem alterou, o quê e quando. O mais recente aparece primeiro.
            </p>
          </div>
          <HistoricoAlteracoes registros={inicial.historico} />
        </section>
      )}
    </div>
  );
}
