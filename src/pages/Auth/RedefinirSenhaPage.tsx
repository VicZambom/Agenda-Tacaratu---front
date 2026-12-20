import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { ButtonLink } from '../../components/Button/ButtonLink';
import { Icon } from '../../components/Icon/Icon';
import { Skeleton } from '../../components/Skeleton/Skeleton';
import { useConsulta } from '../../hooks/useConsulta';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import {
  redefinirSenha,
  validarTokenRedefinicao,
} from '../../services/authService';
import { mensagemDoErro } from '../../services/erros';
import { avaliarSenha } from '../../utils/senha';
import styles from './Auth.module.css';
import { NovaSenhaCampos } from './components/NovaSenhaCampos';

/**
 * Redefinição de senha pelo link enviado por e-mail (RF-004).
 * Também serve para o primeiro acesso de quem recebeu convite (RF-063).
 */
export function RedefinirSenhaPage() {
  useTituloPagina('Criar nova senha');
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();
  const validacao = useConsulta(`token-${token}`, () =>
    validarTokenRedefinicao(token),
  );

  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erros, setErros] = useState<{ nova?: string; confirmacao?: string }>(
    {},
  );
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  if (validacao.carregando) {
    return <Skeleton cartoes={1} rotulo="Conferindo o link" />;
  }

  const dono = validacao.dados;
  if (!dono) {
    return (
      <div className={styles.form}>
        <h1 className={styles.title}>Este link não vale mais</h1>
        <Alert tom="aviso">
          O link de redefinição expirou ou já foi usado. Peça um novo para
          continuar.
        </Alert>
        <ButtonLink to="/painel/recuperar-senha" fullWidth>
          Pedir um novo link
        </ButtonLink>
      </div>
    );
  }

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setErroEnvio(undefined);
    const novosErros: typeof erros = {};
    if (!avaliarSenha(novaSenha, dono).valida) {
      novosErros.nova =
        'A senha ainda não atende a todos os requisitos da lista.';
    }
    if (confirmacao !== novaSenha) {
      novosErros.confirmacao = 'As duas senhas não são iguais.';
    }
    setErros(novosErros);
    if (novosErros.nova) return document.getElementById('nova-senha')?.focus();
    if (novosErros.confirmacao)
      return document.getElementById('confirmar-senha')?.focus();

    setEnviando(true);
    try {
      await redefinirSenha(token, novaSenha);
      navigate('/painel/entrar?motivo=senha-alterada', { replace: true });
    } catch (erro) {
      setErroEnvio(
        mensagemDoErro(erro, 'Não foi possível salvar. Tente de novo.'),
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form className={styles.form} onSubmit={enviar} noValidate>
      <div className={styles.heading}>
        <span className={styles.iconBubble}>
          <Icon nome="chave" tamanho="lg" />
        </span>
        <p className={styles.overline}>Acesso da equipe</p>
        <h1 className={styles.title}>Crie sua nova senha</h1>
        <p className={styles.lead}>
          Conta: <strong>{dono.email}</strong>
        </p>
      </div>

      {erroEnvio && (
        <Alert tom="erro" anuncio="assertivo">
          {erroEnvio}
        </Alert>
      )}

      <NovaSenhaCampos
        novaSenha={novaSenha}
        confirmacao={confirmacao}
        onNovaSenha={setNovaSenha}
        onConfirmacao={setConfirmacao}
        erroNovaSenha={erros.nova}
        erroConfirmacao={erros.confirmacao}
        contexto={dono}
      />

      <div className={styles.actions}>
        <Button
          type="submit"
          fullWidth
          carregando={enviando}
          textoCarregando="Salvando senha"
        >
          Salvar nova senha
        </Button>
        <Link to="/painel/entrar" className={styles.inlineLink}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
