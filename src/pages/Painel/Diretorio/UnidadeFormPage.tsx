import { useRef, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Breadcrumb } from '../../../components/Breadcrumb/Breadcrumb';
import { Button } from '../../../components/Button/Button';
import { ButtonLink } from '../../../components/Button/ButtonLink';
import { EmptyState } from '../../../components/EmptyState/EmptyState';
import { TextAreaField } from '../../../components/Form/TextAreaField';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import { Skeleton } from '../../../components/Skeleton/Skeleton';
import { useAuth, usePermissao } from '../../../hooks/useAuth';
import { useConsulta } from '../../../hooks/useConsulta';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import { navegar } from '../../../routes/navegacao';
import {
  buscarUnidadeDiretorio,
  salvarUnidadeDiretorio,
  validarUnidade,
  type ErrosUnidade,
} from '../../../services/diretorioService';
import { ErroServico, mensagemDoErro } from '../../../services/erros';
import type {
  DadosUnidadeDiretorio,
  UnidadeDiretorio,
} from '../../../types/diretorio';
import { formatarDataHora } from '../../../utils/datas';
import { ListaAvisos } from './components/ListaAvisos';
import { ListaCanais } from './components/ListaCanais';
import styles from './Diretorio.module.css';

/**
 * T-20 — Cadastro e edição de unidade: dados, como chegar (RF-037),
 * serviços, canais oficiais (RF-086) e avisos com vigência (RF-039).
 * A data e o responsável da alteração são gravados ao salvar (RF-038).
 */
export function UnidadeFormPage({ id }: { id?: string }) {
  const edicao = Boolean(id);
  const consulta = useConsulta(`unidade-${id ?? 'nova'}`, () =>
    id ? buscarUnidadeDiretorio(id) : Promise.resolve(null),
  );
  useTituloPagina(
    edicao
      ? `Editar ${consulta.dados?.nome ?? 'unidade'}`
      : 'Cadastrar unidade',
  );

  if (edicao && consulta.carregando) {
    return <Skeleton cartoes={3} rotulo="Carregando a unidade" />;
  }

  if (edicao && !consulta.dados) {
    return (
      <EmptyState
        nivelTitulo="h2"
        icone="predio"
        titulo="Unidade não encontrada"
        descricao="Ela pode ter sido removida. Volte para o diretório."
        acao={
          <ButtonLink href="/painel/diretorio">
            Voltar para o diretório
          </ButtonLink>
        }
      />
    );
  }

  return <FormularioUnidade unidadeInicial={consulta.dados ?? null} />;
}

const VAZIA: DadosUnidadeDiretorio = {
  nome: '',
  endereco: '',
  bairro: '',
  localidade: '',
  telefone: '',
  horarioFuncionamento: '',
  servicos: [],
  pontoReferencia: '',
  rotaDescritiva: '',
  canais: [],
  avisos: [],
};

/** Só os campos que a equipe edita (id, data e responsável vêm do servidor). */
function dadosEditaveis(u: UnidadeDiretorio): DadosUnidadeDiretorio {
  return {
    nome: u.nome,
    endereco: u.endereco,
    bairro: u.bairro,
    localidade: u.localidade,
    telefone: u.telefone,
    horarioFuncionamento: u.horarioFuncionamento,
    servicos: u.servicos,
    pontoReferencia: u.pontoReferencia,
    rotaDescritiva: u.rotaDescritiva,
    canais: u.canais,
    avisos: u.avisos,
  };
}

function paraLinhas(texto: string): string[] {
  return texto
    .split('\n')
    .map((linha) => linha.trim())
    .filter(Boolean);
}

function FormularioUnidade({
  unidadeInicial,
}: {
  unidadeInicial: UnidadeDiretorio | null;
}) {
  const { usuario } = useAuth();
  const podeEditar = usePermissao('diretorio', 'editar');
  const somenteLeitura = !podeEditar;
  const edicao = unidadeInicial !== null;

  const [dados, setDados] = useState<DadosUnidadeDiretorio>(() =>
    unidadeInicial ? dadosEditaveis(unidadeInicial) : VAZIA,
  );
  const [servicosTexto, setServicosTexto] = useState(
    (unidadeInicial?.servicos ?? []).join('\n'),
  );
  const [erros, setErros] = useState<ErrosUnidade>({});
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const refResumo = useRef<HTMLDivElement>(null);

  const campo =
    (
      nome: keyof Omit<DadosUnidadeDiretorio, 'servicos' | 'canais' | 'avisos'>,
    ) =>
    (valor: string) =>
      setDados((d) => ({ ...d, [nome]: valor }));

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setErroEnvio(undefined);
    const completos = { ...dados, servicos: paraLinhas(servicosTexto) };
    const novosErros = validarUnidade(completos);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      window.setTimeout(() => refResumo.current?.focus(), 0);
      return;
    }
    setEnviando(true);
    try {
      const salva = await salvarUnidadeDiretorio(
        unidadeInicial?.id ?? null,
        completos,
        usuario?.nome ?? 'Equipe',
      );
      navegar('/painel/diretorio', {
        estado: {
          mensagem: edicao
            ? `Alterações de ${salva.nome} salvas. O diretório público já mostra os novos dados.`
            : `${salva.nome} cadastrada no diretório.`,
        },
      });
    } catch (erro) {
      const doServidor =
        erro instanceof ErroServico
          ? (erro.detalhes?.erros as ErrosUnidade | undefined)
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
  const titulo = edicao ? unidadeInicial.nome : 'Cadastrar unidade';

  return (
    <div className={styles.page}>
      <Breadcrumb
        itens={[
          { rotulo: 'Painel', para: '/painel' },
          { rotulo: 'Diretório de unidades', para: '/painel/diretorio' },
          { rotulo: edicao ? 'Editar unidade' : 'Cadastrar unidade' },
        ]}
      />

      <PageHeader
        sobretitulo={edicao ? 'Editar unidade' : 'Nova unidade'}
        titulo={titulo}
        descricao="As informações aparecem no diretório público. Ao salvar, registramos a data e o seu nome como responsável pela informação."
      />

      {unidadeInicial && (
        <p className={styles.meta}>
          <Icon nome="relogio" tamanho="sm" />
          <span>
            Última atualização em{' '}
            {formatarDataHora(unidadeInicial.atualizadoEm)} por{' '}
            {unidadeInicial.responsavel}.
          </span>
        </p>
      )}

      {somenteLeitura && (
        <Alert tom="info">
          Você pode ver esta unidade, mas não alterar. Alterações exigem a
          permissão “Criar e editar” no Diretório.
        </Alert>
      )}

      {listaErros.length > 0 && (
        <Alert
          ref={refResumo}
          tom="erro"
          titulo="Corrija os itens abaixo para salvar"
        >
          <ul>
            {listaErros.map(([id, mensagem]) => (
              <li key={id}>
                <a href={`#${id}`}>{mensagem}</a>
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
        aria-label="Dados da unidade"
      >
        <section className={styles.card} aria-labelledby="titulo-unidade">
          <h2 id="titulo-unidade" className={styles.cardTitle}>
            Dados da unidade
          </h2>
          <TextField
            id="un-nome"
            label="Nome da unidade"
            value={dados.nome}
            onChange={campo('nome')}
            erro={erros['un-nome']}
            obrigatorio
            autoComplete="off"
            disabled={somenteLeitura}
          />
          <TextField
            id="un-endereco"
            label="Endereço"
            value={dados.endereco}
            onChange={campo('endereco')}
            dica="Rua e número, ou estrada e quilômetro."
            erro={erros['un-endereco']}
            obrigatorio
            autoComplete="off"
            disabled={somenteLeitura}
          />
          <div className={styles.duasColunas}>
            <TextField
              id="un-bairro"
              label="Bairro"
              value={dados.bairro}
              onChange={campo('bairro')}
              mostrarOpcional
              autoComplete="off"
              disabled={somenteLeitura}
            />
            <TextField
              id="un-localidade"
              label="Localidade"
              value={dados.localidade}
              onChange={campo('localidade')}
              dica="Distrito, povoado ou sede."
              erro={erros['un-localidade']}
              obrigatorio
              autoComplete="off"
              disabled={somenteLeitura}
            />
          </div>
          <div className={styles.duasColunas}>
            <TextField
              id="un-telefone"
              label="Telefone"
              type="tel"
              inputMode="tel"
              value={dados.telefone}
              onChange={campo('telefone')}
              dica="Com DDD, como (87) 0000-0000."
              erro={erros['un-telefone']}
              obrigatorio
              autoComplete="off"
              disabled={somenteLeitura}
            />
            <TextField
              id="un-horario"
              label="Horário de funcionamento"
              value={dados.horarioFuncionamento}
              onChange={campo('horarioFuncionamento')}
              dica="Exemplo: Segunda a sexta, das 7h às 17h."
              erro={erros['un-horario']}
              obrigatorio
              autoComplete="off"
              disabled={somenteLeitura}
            />
          </div>
          <TextAreaField
            id="un-servicos"
            label="Serviços prestados"
            value={servicosTexto}
            onChange={setServicosTexto}
            dica="Um serviço por linha. Use os mesmos nomes da agenda, como Vacinação."
            erro={erros['un-servicos']}
            obrigatorio
            linhas={4}
            disabled={somenteLeitura}
          />
        </section>

        <section className={styles.card} aria-labelledby="titulo-chegar">
          <div>
            <h2 id="titulo-chegar" className={styles.cardTitle}>
              Como chegar
            </h2>
            <p className={styles.cardHint}>
              Ajuda quem não usa mapa no celular. Escreva como você explicaria
              para um vizinho.
            </p>
          </div>
          <TextField
            id="un-referencia"
            label="Ponto de referência"
            value={dados.pontoReferencia}
            onChange={campo('pontoReferencia')}
            dica="Exemplo: Em frente à escola da comunidade."
            mostrarOpcional
            autoComplete="off"
            disabled={somenteLeitura}
          />
          <TextAreaField
            id="un-rota"
            label="Rota descritiva"
            value={dados.rotaDescritiva}
            onChange={campo('rotaDescritiva')}
            dica="Passo a passo a partir de um lugar conhecido, como a praça central."
            mostrarOpcional
            linhas={4}
            maxLength={600}
            disabled={somenteLeitura}
          />
        </section>

        <section className={styles.card} aria-labelledby="titulo-canais">
          <div>
            <h2 id="titulo-canais" className={styles.cardTitle}>
              Canais oficiais de atendimento
            </h2>
            <p className={styles.cardHint}>
              WhatsApp, redes sociais e outros canais além do telefone. Marque
              como confirmado só o canal que a Secretaria validou.
            </p>
          </div>
          <ListaCanais
            canais={dados.canais}
            onChange={(canais) => setDados((d) => ({ ...d, canais }))}
            erros={erros}
            disabled={somenteLeitura}
          />
        </section>

        <section className={styles.card} aria-labelledby="titulo-avisos">
          <div>
            <h2 id="titulo-avisos" className={styles.cardTitle}>
              Avisos para o cidadão
            </h2>
            <p className={styles.cardHint}>
              Serviço indisponível, horário alterado ou ponto facultativo. O
              aviso aparece no site só durante o período informado.
            </p>
          </div>
          <ListaAvisos
            avisos={dados.avisos}
            onChange={(avisos) => setDados((d) => ({ ...d, avisos }))}
            erros={erros}
            disabled={somenteLeitura}
          />
        </section>

        {!somenteLeitura && (
          <div className={styles.formActions}>
            <Button
              type="submit"
              carregando={enviando}
              textoCarregando="Salvando"
            >
              {edicao ? 'Salvar alterações' : 'Cadastrar unidade'}
            </Button>
            <a href="/painel/diretorio" className={styles.cancelar}>
              Cancelar
            </a>
          </div>
        )}
      </form>
    </div>
  );
}
