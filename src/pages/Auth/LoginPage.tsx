import { useRef, useState, type FormEvent } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { Alert, type TomAlerta } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { PasswordField } from '../../components/Form/PasswordField';
import { TextField } from '../../components/Form/TextField';
import { Icon } from '../../components/Icon/Icon';
import { PERFIS } from '../../constants/permissoes';
import {
  MAXIMO_TENTATIVAS_LOGIN,
  TEMPO_BLOQUEIO_MS,
} from '../../constants/seguranca';
import { useAuth } from '../../hooks/useAuth';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import { ErroServico } from '../../services/erros';
import {
  CODIGO_2FA_DEMONSTRACAO,
  SENHA_DEMONSTRACAO,
} from '../../services/mock/bancoUsuariosMock';
import type { CodigoErroAuth, MotivoSaida, PerfilUsuario } from '../../types';
import { emailValido } from '../../utils/texto';
import styles from './Auth.module.css';

const AVISOS_SAIDA: Record<MotivoSaida, { tom: TomAlerta; texto: string }> = {
  inatividade: {
    tom: 'aviso',
    texto:
      'Sua sessão terminou porque ficou um tempo sem uso. Entre de novo para continuar.',
  },
  'sessao-encerrada': {
    tom: 'aviso',
    texto:
      'Sua sessão foi encerrada pela administração ou por uma troca de senha. Entre de novo.',
  },
  saiu: { tom: 'sucesso', texto: 'Você saiu do painel com segurança.' },
  'senha-alterada': {
    tom: 'sucesso',
    texto: 'Senha criada com sucesso. Entre com a nova senha.',
  },
};

const CONTAS_DEMONSTRACAO: { email: string; perfil: PerfilUsuario }[] = [
  { email: 'editora@exemplo.gov.br', perfil: 'editor' },
  { email: 'revisor@exemplo.gov.br', perfil: 'revisor' },
  { email: 'gestora@exemplo.gov.br', perfil: 'aprovador' },
  { email: 'admin@exemplo.gov.br', perfil: 'administrador' },
];

type Etapa =
  | { tipo: 'credenciais' }
  | { tipo: 'segundo-fator'; desafioId: string; emailMascarado: string };

interface ErrosCampos {
  email?: string;
  senha?: string;
  codigo?: string;
}

/**
 * T-13 — Autenticação do painel (RF-004, RNF-SEG-03, RNF-SEG-10).
 * Etapa 1: e-mail e senha. Etapa 2 (aprovador e administrador): código de
 * 6 números do aplicativo autenticador.
 */
export function LoginPage() {
  useTituloPagina('Entrar no painel');
  const { autenticado, entrar, confirmarSegundoFator } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [etapa, setEtapa] = useState<Etapa>({ tipo: 'credenciais' });
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [codigo, setCodigo] = useState('');
  const [errosCampos, setErrosCampos] = useState<ErrosCampos>({});
  const [erroEnvio, setErroEnvio] = useState<{
    codigo: CodigoErroAuth;
    mensagem: string;
  } | null>(null);
  const [enviando, setEnviando] = useState(false);

  const refEmail = useRef<HTMLInputElement>(null);
  const refSenha = useRef<HTMLInputElement>(null);
  const refCodigo = useRef<HTMLInputElement>(null);

  const motivo = params.get('motivo') as MotivoSaida | null;
  const avisoSaida = motivo && AVISOS_SAIDA[motivo];
  const destino = (location.state as { de?: string } | null)?.de ?? '/painel';

  if (autenticado) {
    return <Navigate to={destino} replace />;
  }

  const tratarErro = (erro: unknown) => {
    if (erro instanceof ErroServico) {
      setErroEnvio({
        codigo: erro.codigo as CodigoErroAuth,
        mensagem: erro.message,
      });
    } else {
      setErroEnvio({
        codigo: 'falha-rede',
        mensagem:
          'Não foi possível conectar. Confira sua internet e tente de novo.',
      });
    }
  };

  const enviarCredenciais = async (evento: FormEvent) => {
    evento.preventDefault();
    setErroEnvio(null);

    const novosErros: ErrosCampos = {};
    if (!email.trim()) novosErros.email = 'Digite seu e-mail.';
    else if (!emailValido(email))
      novosErros.email = 'Digite um e-mail válido, como nome@exemplo.gov.br.';
    if (!senha) novosErros.senha = 'Digite sua senha.';
    setErrosCampos(novosErros);

    if (novosErros.email) return refEmail.current?.focus();
    if (novosErros.senha) return refSenha.current?.focus();

    setEnviando(true);
    try {
      const resultado = await entrar(email, senha);
      if (resultado.tipo === 'segundo-fator') {
        setEtapa(resultado);
        setSenha('');
        // Espera a nova etapa aparecer antes de mover o foco.
        window.setTimeout(() => refCodigo.current?.focus(), 0);
      } else {
        navigate(destino, { replace: true });
      }
    } catch (erro) {
      tratarErro(erro);
      setSenha('');
      refSenha.current?.focus();
    } finally {
      setEnviando(false);
    }
  };

  const enviarCodigo = async (evento: FormEvent) => {
    evento.preventDefault();
    if (etapa.tipo !== 'segundo-fator') return;
    setErroEnvio(null);

    if (!/^\d{6}$/.test(codigo)) {
      setErrosCampos({ codigo: 'Digite os 6 números do código.' });
      return refCodigo.current?.focus();
    }
    setErrosCampos({});
    setEnviando(true);
    try {
      await confirmarSegundoFator(etapa.desafioId, codigo);
      navigate(destino, { replace: true });
    } catch (erro) {
      tratarErro(erro);
      setCodigo('');
      if (erro instanceof ErroServico && erro.codigo === 'desafio-expirado') {
        setEtapa({ tipo: 'credenciais' });
      } else {
        refCodigo.current?.focus();
      }
    } finally {
      setEnviando(false);
    }
  };

  const voltarParaCredenciais = () => {
    setEtapa({ tipo: 'credenciais' });
    setCodigo('');
    setErroEnvio(null);
    setErrosCampos({});
    window.setTimeout(() => refEmail.current?.focus(), 0);
  };

  const alertaErro = erroEnvio && (
    <Alert
      tom="erro"
      anuncio="assertivo"
      titulo={
        erroEnvio.codigo === 'conta-bloqueada' ? 'Acesso bloqueado' : undefined
      }
      acoes={
        erroEnvio.codigo === 'conta-bloqueada' ? (
          <Link to="/painel/recuperar-senha" className={styles.inlineLink}>
            Criar uma nova senha
          </Link>
        ) : undefined
      }
    >
      {erroEnvio.mensagem}
    </Alert>
  );

  if (etapa.tipo === 'segundo-fator') {
    return (
      <form className={styles.form} onSubmit={enviarCodigo} noValidate>
        <div className={styles.heading}>
          <span className={styles.iconBubble}>
            <Icon nome="escudo" tamanho="lg" />
          </span>
          <p className={styles.overline}>
            Etapa 2 de 2 · Verificação em duas etapas
          </p>
          <h1 className={styles.title}>Confirme que é você</h1>
          <p className={styles.lead}>
            Abra o aplicativo autenticador do celular e digite o código de 6
            números da conta <strong>{etapa.emailMascarado}</strong>.
          </p>
        </div>

        {alertaErro}

        <TextField
          ref={refCodigo}
          id="codigo-2fa"
          label="Código de verificação"
          value={codigo}
          onChange={(valor) => setCodigo(valor.replace(/\D/g, '').slice(0, 6))}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          erro={errosCampos.codigo}
          dica="O código muda a cada 30 segundos."
          obrigatorio
          className={styles.codeInput}
        />

        {import.meta.env.DEV && (
          <p className={styles.helper}>
            Demonstração: use o código{' '}
            <strong>{CODIGO_2FA_DEMONSTRACAO}</strong>.
          </p>
        )}

        <div className={styles.actions}>
          <Button
            type="submit"
            fullWidth
            carregando={enviando}
            textoCarregando="Confirmando código"
          >
            Confirmar e entrar
          </Button>
          <Button variant="ghost" fullWidth onClick={voltarParaCredenciais}>
            Voltar e usar outra conta
          </Button>
        </div>
        <p className={styles.helper}>
          Perdeu o acesso ao aplicativo? Fale com a administração da plataforma
          para reconfigurar a verificação.
        </p>
      </form>
    );
  }

  return (
    <form className={styles.form} onSubmit={enviarCredenciais} noValidate>
      <div className={styles.heading}>
        <span className={styles.iconBubble}>
          <Icon nome="cadeado" tamanho="lg" />
        </span>
        <p className={styles.overline}>Acesso da equipe</p>
        <h1 className={styles.title}>Entrar no painel</h1>
        <p className={styles.lead}>
          Use o e-mail institucional cadastrado pela Secretaria.
        </p>
      </div>

      {avisoSaida && !erroEnvio && (
        <Alert tom={avisoSaida.tom} anuncio="educado">
          {avisoSaida.texto}
        </Alert>
      )}
      {alertaErro}

      <TextField
        ref={refEmail}
        id="email"
        label="E-mail"
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="username"
        inputMode="email"
        erro={errosCampos.email}
        obrigatorio
        iconeInicial={<Icon nome="email" />}
      />

      <PasswordField
        ref={refSenha}
        id="senha"
        label="Senha"
        value={senha}
        onChange={setSenha}
        autoComplete="current-password"
        erro={errosCampos.senha}
      />

      <div className={styles.rowBetween}>
        <Link to="/painel/recuperar-senha" className={styles.inlineLink}>
          Esqueci minha senha
        </Link>
      </div>

      <Button
        type="submit"
        fullWidth
        carregando={enviando}
        textoCarregando="Entrando"
      >
        Entrar
      </Button>

      <p className={styles.helper}>
        Por segurança, depois de {MAXIMO_TENTATIVAS_LOGIN} tentativas erradas o
        acesso fica bloqueado por {TEMPO_BLOQUEIO_MS / 60000} minutos. Gestores
        e administradores confirmam a entrada com um código no celular.
      </p>

      {import.meta.env.DEV && (
        <details className={styles.demo}>
          <summary>Contas de demonstração (só em desenvolvimento)</summary>
          <p className={styles.helper}>
            Senha de todas: <code>{SENHA_DEMONSTRACAO}</code>
          </p>
          <ul className={styles.demoList}>
            {CONTAS_DEMONSTRACAO.map((conta) => (
              <li key={conta.email}>
                <button
                  type="button"
                  className={styles.demoButton}
                  onClick={() => {
                    setEmail(conta.email);
                    setSenha(SENHA_DEMONSTRACAO);
                  }}
                >
                  <strong>{PERFIS[conta.perfil].rotulo}</strong>
                  {conta.email}
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </form>
  );
}
