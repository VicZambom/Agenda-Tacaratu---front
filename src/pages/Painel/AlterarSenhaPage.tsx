import { useRef, useState, type FormEvent } from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { PasswordField } from '../../components/Form/PasswordField';
import { PageHeader } from '../../components/PageHeader/PageHeader';
import { useAuth } from '../../hooks/useAuth';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import { alterarSenha } from '../../services/authService';
import { ErroServico } from '../../services/erros';
import { avaliarSenha } from '../../utils/senha';
import { NovaSenhaCampos } from '../Auth/components/NovaSenhaCampos';
import styles from './Painel.module.css';

interface Erros {
  atual?: string;
  nova?: string;
  confirmacao?: string;
}

/** Alteração de credencial pelo próprio usuário logado (RF-004). */
export function AlterarSenhaPage() {
  useTituloPagina('Alterar senha');
  const { sessao, usuario, atualizarUsuario } = useAuth();
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erros, setErros] = useState<Erros>({});
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [sucesso, setSucesso] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const refAtual = useRef<HTMLInputElement>(null);
  const refSucesso = useRef<HTMLDivElement>(null);

  if (!sessao || !usuario) return null;

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setErroEnvio(undefined);
    setSucesso(false);

    const novosErros: Erros = {};
    if (!senhaAtual) novosErros.atual = 'Digite sua senha atual.';
    if (!avaliarSenha(novaSenha, usuario).valida) {
      novosErros.nova =
        'A nova senha ainda não atende a todos os requisitos da lista.';
    } else if (novaSenha === senhaAtual) {
      novosErros.nova = 'A nova senha precisa ser diferente da atual.';
    }
    if (confirmacao !== novaSenha)
      novosErros.confirmacao = 'As duas senhas não são iguais.';
    setErros(novosErros);

    if (novosErros.atual) return refAtual.current?.focus();
    if (novosErros.nova) return document.getElementById('nova-senha')?.focus();
    if (novosErros.confirmacao)
      return document.getElementById('confirmar-senha')?.focus();

    setEnviando(true);
    try {
      await alterarSenha(sessao, senhaAtual, novaSenha);
      atualizarUsuario({ exigeTrocaSenha: false });
      setSenhaAtual('');
      setNovaSenha('');
      setConfirmacao('');
      setSucesso(true);
      window.setTimeout(() => refSucesso.current?.focus(), 0);
    } catch (erro) {
      if (
        erro instanceof ErroServico &&
        erro.codigo === 'senha-atual-incorreta'
      ) {
        setErros({ atual: erro.message });
        refAtual.current?.focus();
      } else {
        setErroEnvio(
          erro instanceof ErroServico
            ? erro.message
            : 'Não foi possível salvar. Tente de novo.',
        );
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className={styles.page}>
      <PageHeader
        sobretitulo="Minha conta"
        titulo="Alterar senha"
        descricao="Ao trocar a senha, as outras sessões abertas com a sua conta são encerradas."
      />

      {usuario.exigeTrocaSenha && (
        <Alert tom="aviso" titulo="Troque sua senha para continuar">
          Você entrou com uma senha provisória. Crie uma senha só sua antes de
          usar o painel.
        </Alert>
      )}

      {sucesso && (
        <Alert ref={refSucesso} tom="sucesso" titulo="Senha alterada">
          Sua nova senha já vale. As outras sessões da sua conta foram
          encerradas.
        </Alert>
      )}

      {erroEnvio && (
        <Alert tom="erro" anuncio="assertivo">
          {erroEnvio}
        </Alert>
      )}

      <form
        className={`${styles.card} ${styles.formNarrow}`}
        onSubmit={enviar}
        noValidate
      >
        <PasswordField
          ref={refAtual}
          id="senha-atual"
          label="Senha atual"
          value={senhaAtual}
          onChange={setSenhaAtual}
          autoComplete="current-password"
          erro={erros.atual}
        />
        <NovaSenhaCampos
          novaSenha={novaSenha}
          confirmacao={confirmacao}
          onNovaSenha={setNovaSenha}
          onConfirmacao={setConfirmacao}
          erroNovaSenha={erros.nova}
          erroConfirmacao={erros.confirmacao}
          contexto={usuario}
        />
        <div>
          <Button
            type="submit"
            carregando={enviando}
            textoCarregando="Salvando nova senha"
          >
            Salvar nova senha
          </Button>
        </div>
      </form>
    </div>
  );
}
