import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert } from '../../../components/Alert/Alert';
import { Breadcrumb } from '../../../components/Breadcrumb/Breadcrumb';
import { Button } from '../../../components/Button/Button';
import { ButtonLink } from '../../../components/Button/ButtonLink';
import { EmptyState } from '../../../components/EmptyState/EmptyState';
import { SelectField } from '../../../components/Form/SelectField';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import { Skeleton } from '../../../components/Skeleton/Skeleton';
import {
  copiarPermissoesPadrao,
  encontrarConflitos,
  MODULOS,
  PERFIS,
  permissoesIguaisAoPadrao,
  ROTULOS_ACAO,
} from '../../../constants/permissoes';
import { useAuth, usePermissao } from '../../../hooks/useAuth';
import { useConsulta } from '../../../hooks/useConsulta';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import { listarOpcoesFiltro } from '../../../services/agendaService';
import { ErroServico, mensagemDoErro } from '../../../services/erros';
import {
  atualizarUsuario,
  buscarUsuario,
  criarUsuario,
} from '../../../services/usuariosService';
import type {
  PerfilUsuario,
  PermissoesUsuario,
  UnidadeAgenda,
  Usuario,
} from '../../../types';
import { emailValido } from '../../../utils/texto';
import { MatrizPermissoes } from './components/MatrizPermissoes';
import { PainelSegurancaUsuario } from './components/PainelSegurancaUsuario';
import { SeletorPerfil } from './components/SeletorPerfil';
import styles from './UsuarioForm.module.css';

/**
 * T-21 — Cadastro e edição de usuário (RF-063): dados institucionais,
 * perfil (RF-003), permissões por módulo com menor privilégio e separação
 * de funções (RNF-SEG-04) e ações de segurança do acesso (RNF-SEG-03).
 */
export function UsuarioFormPage() {
  const { id } = useParams();
  const edicao = Boolean(id);
  const consulta = useConsulta(`usuario-${id ?? 'novo'}`, () =>
    id ? buscarUsuario(id) : Promise.resolve(null),
  );
  const unidades = useConsulta('unidades', listarOpcoesFiltro);
  useTituloPagina(
    edicao
      ? `Editar ${consulta.dados?.nome ?? 'usuário'}`
      : 'Cadastrar usuário',
  );

  if (edicao && consulta.carregando) {
    return <Skeleton cartoes={2} rotulo="Carregando usuário" />;
  }

  if (edicao && !consulta.dados) {
    return (
      <EmptyState
        nivelTitulo="h2"
        icone="pessoa"
        titulo="Usuário não encontrado"
        descricao="Ele pode ter sido removido. Volte para a lista de usuários."
        acao={
          <ButtonLink to="/painel/usuarios">Voltar para a lista</ButtonLink>
        }
      />
    );
  }

  return (
    <FormularioUsuario
      key={id ?? 'novo'}
      usuarioInicial={consulta.dados ?? null}
      unidades={unidades.dados?.unidades ?? []}
    />
  );
}

interface FormularioUsuarioProps {
  usuarioInicial: Usuario | null;
  unidades: UnidadeAgenda[];
}

interface ErrosFormulario {
  nome?: string;
  email?: string;
  permissoes?: string;
}

function FormularioUsuario({
  usuarioInicial,
  unidades,
}: FormularioUsuarioProps) {
  const navigate = useNavigate();
  const { usuario: logado, atualizarUsuario: atualizarSessao } = useAuth();
  const podeGerenciar = usePermissao('usuarios', 'gerenciar');
  const edicao = usuarioInicial !== null;

  const [nome, setNome] = useState(usuarioInicial?.nome ?? '');
  const [email, setEmail] = useState(usuarioInicial?.email ?? '');
  const [unidadeId, setUnidadeId] = useState(usuarioInicial?.unidadeId ?? '');
  const [perfil, setPerfil] = useState<PerfilUsuario>(
    usuarioInicial?.perfil ?? 'editor',
  );
  const [permissoes, setPermissoes] = useState<PermissoesUsuario>(
    usuarioInicial?.permissoes ?? copiarPermissoesPadrao('editor'),
  );
  const [erros, setErros] = useState<ErrosFormulario>({});
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [avisoPerfil, setAvisoPerfil] = useState('');
  const [enviando, setEnviando] = useState(false);
  const refResumo = useRef<HTMLDivElement>(null);

  const conflitos = encontrarConflitos(permissoes);
  const personalizado = !permissoesIguaisAoPadrao(perfil, permissoes);
  const somenteLeitura = !podeGerenciar;

  const mudarPerfil = (novo: PerfilUsuario) => {
    setPerfil(novo);
    setPermissoes(copiarPermissoesPadrao(novo));
    setAvisoPerfil(
      `Permissões ajustadas para o padrão do perfil ${PERFIS[novo].rotulo}.`,
    );
  };

  const restaurarPadrao = () => {
    setPermissoes(copiarPermissoesPadrao(perfil));
    setAvisoPerfil(
      `Permissões restauradas para o padrão do perfil ${PERFIS[perfil].rotulo}.`,
    );
  };

  const validar = (): ErrosFormulario => {
    const novos: ErrosFormulario = {};
    if (nome.trim().length < 3)
      novos.nome = 'Digite o nome completo da pessoa.';
    if (!email.trim()) novos.email = 'Digite o e-mail institucional.';
    else if (!emailValido(email))
      novos.email = 'Digite um e-mail válido, como nome@exemplo.gov.br.';
    if (Object.keys(permissoes).length === 0) {
      novos.permissoes = 'Marque ao menos uma permissão.';
    } else if (conflitos.length > 0) {
      novos.permissoes = `A mesma pessoa não pode elaborar, revisar e aprovar no mesmo módulo (${conflitos
        .map((c) => MODULOS[c.modulo].rotulo)
        .join(', ')}).`;
    }
    return novos;
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setErroEnvio(undefined);
    const novosErros = validar();
    setErros(novosErros);
    if (Object.keys(novosErros).length > 0) {
      window.setTimeout(() => refResumo.current?.focus(), 0);
      return;
    }

    const dados = {
      nome,
      email,
      perfil,
      unidadeId: unidadeId || undefined,
      permissoes,
    };

    setEnviando(true);
    try {
      if (usuarioInicial && logado) {
        const salvo = await atualizarUsuario(
          usuarioInicial.id,
          dados,
          logado.id,
        );
        if (salvo.id === logado.id) {
          atualizarSessao({
            nome: salvo.nome,
            perfil: salvo.perfil,
            permissoes: salvo.permissoes,
          });
        }
        navigate('/painel/usuarios', {
          state: { mensagem: `Alterações de ${salvo.nome} salvas.` },
        });
      } else {
        const criado = await criarUsuario(dados);
        navigate('/painel/usuarios', {
          state: {
            mensagem: `Cadastro de ${criado.nome} criado. Enviamos um convite para ${criado.email} criar a senha.`,
          },
        });
      }
    } catch (erro) {
      if (erro instanceof ErroServico && erro.codigo === 'email-duplicado') {
        setErros({ email: erro.message });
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

  const listaErros = (
    [
      ['campo-nome', erros.nome],
      ['campo-email', erros.email],
      ['campo-permissoes', erros.permissoes],
    ] as const
  ).filter(([, msg]) => Boolean(msg));

  const titulo = edicao ? usuarioInicial.nome : 'Cadastrar usuário';

  return (
    <div className={styles.page}>
      <Breadcrumb
        itens={[
          { rotulo: 'Painel', para: '/painel' },
          { rotulo: 'Usuários e perfis', para: '/painel/usuarios' },
          { rotulo: edicao ? 'Editar usuário' : 'Cadastrar usuário' },
        ]}
      />

      <PageHeader
        sobretitulo={edicao ? 'Editar usuário' : 'Novo usuário'}
        titulo={titulo}
        descricao={
          edicao
            ? 'Atualize os dados, o perfil e as permissões. As mudanças valem no próximo acesso da pessoa.'
            : 'A pessoa vai receber um convite no e-mail para criar a própria senha. Ninguém além dela conhece a senha.'
        }
      />

      {somenteLeitura && (
        <Alert tom="info">
          Você pode ver este cadastro, mas não alterar. Alterações exigem a
          permissão “Gerenciar” em Usuários e perfis.
        </Alert>
      )}

      {listaErros.length > 0 && (
        <Alert
          ref={refResumo}
          tom="erro"
          titulo="Corrija os itens abaixo para salvar"
        >
          <ul>
            {listaErros.map(([campo, msg]) => (
              <li key={campo}>
                <a href={`#${campo}`}>{msg}</a>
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

      <div className={styles.layout}>
        <form
          className={styles.form}
          onSubmit={enviar}
          noValidate
          aria-label="Dados do usuário"
        >
          <section className={styles.card} aria-labelledby="titulo-dados">
            <h2 id="titulo-dados" className={styles.cardTitle}>
              Dados da pessoa
            </h2>
            <p className={styles.cardHint}>
              Coletamos só o necessário para o acesso e a auditoria (LGPD).
            </p>
            <TextField
              id="campo-nome"
              label="Nome completo"
              value={nome}
              onChange={setNome}
              autoComplete="off"
              erro={erros.nome}
              obrigatorio
              disabled={somenteLeitura}
            />
            <TextField
              id="campo-email"
              label="E-mail institucional"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="off"
              inputMode="email"
              dica="O convite e os avisos de segurança chegam neste e-mail."
              erro={erros.email}
              obrigatorio
              disabled={somenteLeitura}
            />
            <SelectField
              id="campo-unidade"
              label="Unidade de lotação"
              value={unidadeId}
              onChange={setUnidadeId}
              opcaoVazia="Secretaria de Saúde (todas as unidades)"
              opcoes={unidades.map((u) => ({ valor: u.id, rotulo: u.nome }))}
              dica="Agentes comunitários normalmente ficam ligados a uma unidade."
              disabled={somenteLeitura}
            />
          </section>

          <section className={styles.card} aria-labelledby="titulo-perfil">
            <h2 id="titulo-perfil" className={styles.cardTitle}>
              Perfil
            </h2>
            <SeletorPerfil
              valor={perfil}
              onChange={mudarPerfil}
              disabled={somenteLeitura}
            />
            <p className="sr-only" role="status" aria-live="polite">
              {avisoPerfil}
            </p>
          </section>

          <section
            className={styles.card}
            aria-labelledby="titulo-permissoes"
            id="campo-permissoes"
          >
            <div className={styles.cardHeader}>
              <div>
                <h2 id="titulo-permissoes" className={styles.cardTitle}>
                  Permissões por módulo
                </h2>
                <p id="descricao-permissoes" className={styles.cardHint}>
                  Começa com o padrão do perfil{' '}
                  <strong>{PERFIS[perfil].rotulo}</strong>. Marque só o que a
                  pessoa precisa. Células com <strong>+</strong> estão além do
                  padrão.
                </p>
              </div>
              {personalizado && !somenteLeitura && (
                <Button
                  variant="ghost"
                  tamanho="sm"
                  icone={<Icon nome="atualizar" tamanho="sm" />}
                  onClick={restaurarPadrao}
                >
                  Restaurar padrão do perfil
                </Button>
              )}
            </div>

            {conflitos.length > 0 && (
              <Alert tom="erro" titulo="Conflito de funções" anuncio="educado">
                Por segurança, a mesma pessoa não pode elaborar, revisar e
                aprovar no mesmo módulo:
                <ul>
                  {conflitos.map((c) => (
                    <li key={c.modulo}>
                      <strong>{MODULOS[c.modulo].rotulo}:</strong>{' '}
                      {c.acoes
                        .map((a) => ROTULOS_ACAO[a].toLowerCase())
                        .join(' + ')}
                    </li>
                  ))}
                </ul>
              </Alert>
            )}
            {erros.permissoes && conflitos.length === 0 && (
              <Alert tom="erro">{erros.permissoes}</Alert>
            )}

            <MatrizPermissoes
              perfil={perfil}
              permissoes={permissoes}
              onChange={setPermissoes}
              somenteLeitura={somenteLeitura}
              idDescricao="descricao-permissoes"
            />
          </section>

          {!somenteLeitura && (
            <div className={styles.formActions}>
              <Button
                type="submit"
                carregando={enviando}
                textoCarregando="Salvando"
              >
                {edicao ? 'Salvar alterações' : 'Cadastrar e enviar convite'}
              </Button>
              <Link to="/painel/usuarios" className={styles.cancel}>
                Cancelar
              </Link>
            </div>
          )}
        </form>

        {usuarioInicial && logado && (
          <aside className={styles.aside}>
            <PainelSegurancaUsuario
              usuarioInicial={usuarioInicial}
              idUsuarioLogado={logado.id}
              podeGerenciar={podeGerenciar}
            />
          </aside>
        )}
      </div>
    </div>
  );
}
