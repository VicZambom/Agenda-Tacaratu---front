import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { TextField } from '../../components/Form/TextField';
import { Icon } from '../../components/Icon/Icon';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import { solicitarRecuperacao } from '../../services/authService';
import { emailValido } from '../../utils/texto';
import styles from './Auth.module.css';

/**
 * Recuperação de senha (RF-004). A resposta é sempre a mesma, exista ou não
 * o e-mail, para não revelar quem tem cadastro no painel.
 */
export function RecuperarSenhaPage() {
  useTituloPagina('Recuperar senha');
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [linkDemonstracao, setLinkDemonstracao] = useState<string>();
  const [falha, setFalha] = useState(false);
  const refEmail = useRef<HTMLInputElement>(null);

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setFalha(false);
    if (!emailValido(email)) {
      setErro('Digite um e-mail válido, como nome@exemplo.gov.br.');
      refEmail.current?.focus();
      return;
    }
    setErro(undefined);
    setEnviando(true);
    try {
      const resposta = await solicitarRecuperacao(email);
      setLinkDemonstracao(resposta.linkDemonstracao);
      setEnviado(true);
    } catch {
      setFalha(true);
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <div className={styles.form}>
        <div className={styles.heading}>
          <span className={styles.iconBubble}>
            <Icon nome="email" tamanho="lg" />
          </span>
          <h1 className={styles.title}>Confira seu e-mail</h1>
        </div>
        <Alert tom="sucesso" anuncio="educado">
          Se <strong>{email}</strong> estiver cadastrado, você vai receber um
          link para criar uma nova senha. O link vale por 30 minutos.
        </Alert>
        <p className={styles.helper}>
          Não chegou? Veja a caixa de spam ou lixo eletrônico. Se precisar, peça
          um novo link ou fale com a administração da plataforma.
        </p>
        {linkDemonstracao && (
          <p className={styles.demo}>
            Demonstração:{' '}
            <Link to={linkDemonstracao}>abrir o link de redefinição</Link>
          </p>
        )}
        <div className={styles.actions}>
          <Button variant="outline" fullWidth onClick={() => setEnviado(false)}>
            Pedir um novo link
          </Button>
          <Link to="/painel/entrar" className={styles.inlineLink}>
            Voltar para entrar
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={enviar} noValidate>
      <div className={styles.heading}>
        <span className={styles.iconBubble}>
          <Icon nome="chave" tamanho="lg" />
        </span>
        <p className={styles.overline}>Acesso da equipe</p>
        <h1 className={styles.title}>Esqueceu a senha?</h1>
        <p className={styles.lead}>
          Digite o e-mail cadastrado. Vamos enviar um link para você criar uma
          nova senha.
        </p>
      </div>

      {falha && (
        <Alert tom="erro" anuncio="assertivo">
          Não foi possível enviar agora. Confira sua internet e tente de novo.
        </Alert>
      )}

      <TextField
        ref={refEmail}
        id="email-recuperacao"
        label="E-mail"
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="username"
        inputMode="email"
        erro={erro}
        obrigatorio
        iconeInicial={<Icon nome="email" />}
      />

      <div className={styles.actions}>
        <Button
          type="submit"
          fullWidth
          carregando={enviando}
          textoCarregando="Enviando link"
        >
          Enviar link
        </Button>
        <Link to="/painel/entrar" className={styles.inlineLink}>
          <Icon nome="voltar" tamanho="sm" />
          &nbsp;Voltar para entrar
        </Link>
      </div>
    </form>
  );
}
