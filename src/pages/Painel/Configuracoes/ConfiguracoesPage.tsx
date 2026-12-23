import { useRef, useState, type FormEvent } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Button } from '../../../components/Button/Button';
import { TextAreaField } from '../../../components/Form/TextAreaField';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { Modal } from '../../../components/Modal/Modal';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import { Skeleton } from '../../../components/Skeleton/Skeleton';
import { useAuth, usePermissao } from '../../../hooks/useAuth';
import { useConsulta } from '../../../hooks/useConsulta';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import {
  obterConfiguracao,
  restaurarConfiguracaoPadrao,
  salvarConfiguracao,
  validarConfiguracao,
  type ErrosConfiguracao,
} from '../../../services/configuracoesService';
import { ErroServico, mensagemDoErro } from '../../../services/erros';
import type {
  ConfiguracaoInstitucional,
  DadosConfiguracao,
  DadosOrgao,
  TextosInstitucionais,
} from '../../../types/institucional';
import { formatarDataHora } from '../../../utils/datas';
import { ListaContatos } from './components/ListaContatos';
import { ListaLinks } from './components/ListaLinks';
import { OrdemInicio } from './components/OrdemInicio';
import styles from './Configuracoes.module.css';

/**
 * T-24 — Configurações institucionais (RF-075 / RF-084 / RF-040): dados da
 * Secretaria, textos do site, contatos e ouvidoria, links oficiais e a
 * ordem dos destaques da página inicial, sem alterar o código.
 */
export function ConfiguracoesPage() {
  useTituloPagina('Configurações institucionais');
  const consulta = useConsulta('configuracoes', obterConfiguracao);

  if (consulta.carregando && !consulta.dados) {
    return <Skeleton cartoes={3} rotulo="Carregando as configurações" />;
  }

  if (!consulta.dados) {
    return (
      <Alert
        tom="erro"
        titulo="Não foi possível carregar as configurações"
        acoes={
          <Button variant="outline" onClick={consulta.recarregar}>
            Tentar de novo
          </Button>
        }
      >
        Verifique a conexão e tente de novo.
      </Alert>
    );
  }

  return <FormularioConfiguracoes inicial={consulta.dados} />;
}

function separarDados({
  orgao,
  textos,
  contatos,
  links,
  ordemInicio,
}: ConfiguracaoInstitucional): DadosConfiguracao {
  return { orgao, textos, contatos, links, ordemInicio };
}

/** Erros sem campo próprio levam ao título da seção. */
const ALVOS_ERRO: Record<string, string> = {
  'cfg-contatos': 'titulo-contatos',
};

function FormularioConfiguracoes({
  inicial,
}: {
  inicial: ConfiguracaoInstitucional;
}) {
  const { usuario } = useAuth();
  const podeGerenciar = usePermissao('configuracoes', 'gerenciar');
  const somenteLeitura = !podeGerenciar;

  const [dados, setDados] = useState<DadosConfiguracao>(() =>
    separarDados(inicial),
  );
  const [meta, setMeta] = useState({
    em: inicial.atualizadoEm,
    por: inicial.atualizadoPor,
  });
  const [erros, setErros] = useState<ErrosConfiguracao>({});
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [sucesso, setSucesso] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const [confirmarRestauracao, setConfirmarRestauracao] = useState(false);
  const [restaurando, setRestaurando] = useState(false);
  const refResumo = useRef<HTMLDivElement>(null);
  const refSucesso = useRef<HTMLDivElement>(null);

  const alterarOrgao = (campo: keyof DadosOrgao) => (valor: string) =>
    setDados((d) => ({ ...d, orgao: { ...d.orgao, [campo]: valor } }));
  const alterarTexto = (campo: keyof TextosInstitucionais) => (valor: string) =>
    setDados((d) => ({ ...d, textos: { ...d.textos, [campo]: valor } }));

  const aplicarSalvo = (salvo: ConfiguracaoInstitucional, mensagem: string) => {
    setDados(separarDados(salvo));
    setMeta({ em: salvo.atualizadoEm, por: salvo.atualizadoPor });
    setErros({});
    setSucesso(mensagem);
    window.setTimeout(() => refSucesso.current?.focus(), 0);
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setErroEnvio(undefined);
    setSucesso(undefined);
    const novosErros = validarConfiguracao(dados);
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      window.setTimeout(() => refResumo.current?.focus(), 0);
      return;
    }
    setEnviando(true);
    try {
      const salvo = await salvarConfiguracao(dados, usuario?.nome ?? 'Equipe');
      aplicarSalvo(
        salvo,
        'Configurações salvas. O site público já mostra os novos dados.',
      );
    } catch (erro) {
      const doServidor =
        erro instanceof ErroServico
          ? (erro.detalhes?.erros as ErrosConfiguracao | undefined)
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

  const restaurar = async () => {
    setRestaurando(true);
    setErroEnvio(undefined);
    try {
      const salvo = await restaurarConfiguracaoPadrao(
        usuario?.nome ?? 'Equipe',
      );
      setConfirmarRestauracao(false);
      aplicarSalvo(salvo, 'Os dados de implantação foram restaurados.');
    } catch (erro) {
      setConfirmarRestauracao(false);
      setErroEnvio(
        mensagemDoErro(erro, 'Não foi possível restaurar. Tente de novo.'),
      );
    } finally {
      setRestaurando(false);
    }
  };

  const listaErros = Object.entries(erros);
  const { orgao, textos } = dados;

  return (
    <div className={styles.page}>
      <PageHeader
        sobretitulo="Tela T-24"
        titulo="Configurações institucionais"
        descricao="Dados da Secretaria, textos, contatos e links que aparecem no site público. As mudanças valem assim que você salvar."
      />

      <p className={styles.meta}>
        <Icon nome="relogio" tamanho="sm" />
        {meta.em ? (
          <span>
            Última alteração em {formatarDataHora(meta.em)}
            {meta.por && ` por ${meta.por}`}.
          </span>
        ) : (
          <span>Usando os dados de implantação, ainda sem alterações.</span>
        )}
      </p>

      {somenteLeitura && (
        <Alert tom="info">
          Você pode ver as configurações, mas não alterar. Alterações exigem a
          permissão “Gerenciar” em Configurações.
        </Alert>
      )}

      {sucesso && (
        <Alert ref={refSucesso} tom="sucesso" anuncio="educado">
          {sucesso}
        </Alert>
      )}

      {listaErros.length > 0 && (
        <Alert
          ref={refResumo}
          tom="erro"
          titulo="Corrija os itens abaixo para salvar"
        >
          <ul>
            {listaErros.map(([campo, mensagem]) => (
              <li key={campo}>
                <a href={`#${ALVOS_ERRO[campo] ?? campo}`}>{mensagem}</a>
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
        aria-label="Configurações institucionais"
      >
        <section className={styles.card} aria-labelledby="titulo-orgao">
          <div>
            <h2 id="titulo-orgao" className={styles.cardTitle}>
              Dados da Secretaria
            </h2>
            <p className={styles.cardHint}>
              Aparecem no rodapé do site e no diretório de unidades.
            </p>
          </div>
          <TextField
            id="cfg-nome"
            label="Nome do órgão"
            value={orgao.nome}
            onChange={alterarOrgao('nome')}
            erro={erros['cfg-nome']}
            obrigatorio
            autoComplete="organization"
            disabled={somenteLeitura}
          />
          <TextField
            id="cfg-endereco"
            label="Endereço"
            value={orgao.endereco}
            onChange={alterarOrgao('endereco')}
            erro={erros['cfg-endereco']}
            obrigatorio
            autoComplete="off"
            disabled={somenteLeitura}
          />
          <div className={styles.duasColunas}>
            <TextField
              id="cfg-telefone"
              label="Telefone"
              type="tel"
              inputMode="tel"
              value={orgao.telefone}
              onChange={alterarOrgao('telefone')}
              dica="Com DDD, como (87) 0000-0000."
              erro={erros['cfg-telefone']}
              obrigatorio
              autoComplete="off"
              disabled={somenteLeitura}
            />
            <TextField
              id="cfg-email"
              label="E-mail"
              type="email"
              inputMode="email"
              value={orgao.email}
              onChange={alterarOrgao('email')}
              dica="E-mail institucional da Secretaria."
              erro={erros['cfg-email']}
              obrigatorio
              autoComplete="off"
              disabled={somenteLeitura}
            />
          </div>
          <fieldset className={styles.grupo}>
            <legend className={styles.grupoTitulo}>
              Horário de atendimento
            </legend>
            <div className={styles.tresColunas}>
              <TextField
                id="cfg-dias"
                label="Dias"
                value={orgao.diasAtendimento}
                onChange={alterarOrgao('diasAtendimento')}
                erro={erros['cfg-dias']}
                obrigatorio
                autoComplete="off"
                disabled={somenteLeitura}
              />
              <TextField
                id="cfg-inicio"
                label="Abre às"
                type="time"
                value={orgao.inicioAtendimento}
                onChange={alterarOrgao('inicioAtendimento')}
                erro={erros['cfg-inicio']}
                obrigatorio
                disabled={somenteLeitura}
              />
              <TextField
                id="cfg-fim"
                label="Fecha às"
                type="time"
                value={orgao.fimAtendimento}
                onChange={alterarOrgao('fimAtendimento')}
                erro={erros['cfg-fim']}
                obrigatorio
                disabled={somenteLeitura}
              />
            </div>
          </fieldset>
        </section>

        <section className={styles.card} aria-labelledby="titulo-textos">
          <h2 id="titulo-textos" className={styles.cardTitle}>
            Textos institucionais
          </h2>
          <TextAreaField
            id="cfg-apresentacao"
            label="Apresentação do site"
            value={textos.apresentacao}
            onChange={alterarTexto('apresentacao')}
            dica="Frase curta mostrada no rodapé, ao lado da marca."
            erro={erros['cfg-apresentacao']}
            obrigatorio
            maxLength={240}
            disabled={somenteLeitura}
          />
          <TextAreaField
            id="cfg-aviso"
            label="Aviso de caráter educativo"
            value={textos.avisoEducativo}
            onChange={alterarTexto('avisoEducativo')}
            dica="Lembra que a informação não substitui a consulta profissional."
            erro={erros['cfg-aviso']}
            obrigatorio
            maxLength={400}
            linhas={4}
            disabled={somenteLeitura}
          />
        </section>

        <section className={styles.card} aria-labelledby="titulo-contatos">
          <div>
            <h2 id="titulo-contatos" tabIndex={-1} className={styles.cardTitle}>
              Contatos, ouvidoria e denúncia
            </h2>
            <p className={styles.cardHint}>
              Listados no diretório de unidades. Marque como confirmado só o
              canal que a Secretaria validou.
            </p>
          </div>
          {erros['cfg-contatos'] && (
            <Alert tom="erro">{erros['cfg-contatos']}</Alert>
          )}
          <ListaContatos
            contatos={dados.contatos}
            onChange={(contatos) => setDados((d) => ({ ...d, contatos }))}
            erros={erros}
            disabled={somenteLeitura}
          />
        </section>

        <section className={styles.card} aria-labelledby="titulo-links">
          <div>
            <h2 id="titulo-links" className={styles.cardTitle}>
              Links oficiais
            </h2>
            <p className={styles.cardHint}>
              Portal da Prefeitura e redes sociais oficiais, mostrados no
              rodapé.
            </p>
          </div>
          <ListaLinks
            links={dados.links}
            onChange={(links) => setDados((d) => ({ ...d, links }))}
            erros={erros}
            disabled={somenteLeitura}
          />
        </section>

        <section className={styles.card} aria-labelledby="titulo-ordem">
          <div>
            <h2 id="titulo-ordem" className={styles.cardTitle}>
              Ordem dos destaques da página inicial
            </h2>
            <p className={styles.cardHint}>
              O primeiro bloco aparece no topo. Use para dar prioridade ao que é
              mais importante no momento.
            </p>
          </div>
          <OrdemInicio
            ordem={dados.ordemInicio}
            onChange={(ordemInicio) => setDados((d) => ({ ...d, ordemInicio }))}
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
              Salvar configurações
            </Button>
            <Button
              variant="ghost"
              icone={<Icon nome="atualizar" tamanho="sm" />}
              onClick={() => setConfirmarRestauracao(true)}
            >
              Restaurar dados de implantação
            </Button>
          </div>
        )}
      </form>

      <Modal
        aberto={confirmarRestauracao}
        titulo="Restaurar os dados de implantação?"
        papel="alertdialog"
        onFechar={() => setConfirmarRestauracao(false)}
        acoes={
          <>
            <Button
              variant="danger"
              carregando={restaurando}
              textoCarregando="Restaurando"
              onClick={restaurar}
            >
              Restaurar
            </Button>
            <Button
              variant="outline"
              onClick={() => setConfirmarRestauracao(false)}
            >
              Cancelar
            </Button>
          </>
        }
      >
        <p>
          Todos os campos voltam aos dados que vieram com a instalação. As
          alterações feitas até agora serão perdidas.
        </p>
      </Modal>
    </div>
  );
}
