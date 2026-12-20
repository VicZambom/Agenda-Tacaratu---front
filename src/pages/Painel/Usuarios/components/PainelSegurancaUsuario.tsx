import { useState } from 'react';
import { Alert, type TomAlerta } from '../../../../components/Alert/Alert';
import { SituacaoAcessoBadge } from '../../../../components/Badge/SituacaoAcessoBadge';
import { Button } from '../../../../components/Button/Button';
import { Icon } from '../../../../components/Icon/Icon';
import { Modal } from '../../../../components/Modal/Modal';
import {
  PERFIS,
  ROTULOS_SITUACAO_ACESSO,
} from '../../../../constants/permissoes';
import { mensagemDoErro } from '../../../../services/erros';
import * as usuariosService from '../../../../services/usuariosService';
import type { Usuario } from '../../../../types';
import { formatarDataHora } from '../../../../utils/datas';
import { plural } from '../../../../utils/texto';
import styles from './PainelSegurancaUsuario.module.css';

type AcaoSeguranca =
  | 'reenviar-convite'
  | 'desbloquear'
  | 'encerrar-sessoes'
  | 'redefinir-senha'
  | 'desativar'
  | 'reativar';

export interface PainelSegurancaUsuarioProps {
  usuarioInicial: Usuario;
  idUsuarioLogado: string;
  podeGerenciar: boolean;
}

/**
 * Situação e ações de segurança do acesso de um usuário (T-21 + RNF-SEG-03):
 * convite, desbloqueio, encerramento remoto de sessões, redefinição de senha
 * e desativação. Ações destrutivas pedem confirmação.
 */
export function PainelSegurancaUsuario({
  usuarioInicial,
  idUsuarioLogado,
  podeGerenciar,
}: PainelSegurancaUsuarioProps) {
  const [usuario, setUsuario] = useState(usuarioInicial);
  const [executando, setExecutando] = useState<AcaoSeguranca | null>(null);
  const [confirmar, setConfirmar] = useState<
    'desativar' | 'encerrar-sessoes' | null
  >(null);
  const [retorno, setRetorno] = useState<{
    tom: TomAlerta;
    texto: string;
  } | null>(null);
  const ehVoceMesmo = usuario.id === idUsuarioLogado;

  const executar = async (acao: AcaoSeguranca) => {
    setConfirmar(null);
    setExecutando(acao);
    setRetorno(null);
    try {
      const chamadas: Record<AcaoSeguranca, () => Promise<Usuario>> = {
        'reenviar-convite': () => usuariosService.reenviarConvite(usuario.id),
        desbloquear: () => usuariosService.desbloquearUsuario(usuario.id),
        'encerrar-sessoes': () => usuariosService.encerrarSessoes(usuario.id),
        'redefinir-senha': () =>
          usuariosService.enviarRedefinicaoSenha(usuario.id),
        desativar: () =>
          usuariosService.desativarUsuario(usuario.id, idUsuarioLogado),
        reativar: () => usuariosService.reativarUsuario(usuario.id),
      };
      const atualizado = await chamadas[acao]();
      setUsuario({ ...atualizado });
      const textos: Record<AcaoSeguranca, string> = {
        'reenviar-convite': `Novo convite enviado para ${usuario.email}.`,
        desbloquear: 'Acesso desbloqueado. A pessoa já pode entrar de novo.',
        'encerrar-sessoes':
          'Todas as sessões foram encerradas. A pessoa precisará entrar de novo.',
        'redefinir-senha': `Link para criar nova senha enviado para ${usuario.email}.`,
        desativar: 'Acesso desativado e sessões encerradas.',
        reativar: 'Acesso reativado.',
      };
      setRetorno({ tom: 'sucesso', texto: textos[acao] });
    } catch (erro) {
      setRetorno({
        tom: 'erro',
        texto: mensagemDoErro(erro, 'Não foi possível concluir a ação.'),
      });
    } finally {
      setExecutando(null);
    }
  };

  const botao = (
    acao: AcaoSeguranca,
    rotulo: string,
    variante: 'outline' | 'danger' = 'outline',
  ) => (
    <Button
      variant={variante}
      tamanho="sm"
      carregando={executando === acao}
      disabled={executando !== null && executando !== acao}
      onClick={() =>
        acao === 'desativar' || acao === 'encerrar-sessoes'
          ? setConfirmar(acao)
          : void executar(acao)
      }
    >
      {rotulo}
    </Button>
  );

  return (
    <section className={styles.panel} aria-labelledby="titulo-seguranca">
      <h2 id="titulo-seguranca" className={styles.title}>
        <Icon nome="escudo" />
        Segurança do acesso
      </h2>

      <dl className={styles.facts}>
        <div>
          <dt>Situação</dt>
          <dd>
            <SituacaoAcessoBadge situacao={usuario.situacao} />
            <span className={styles.factHint}>
              {ROTULOS_SITUACAO_ACESSO[usuario.situacao].descricao}
            </span>
          </dd>
        </div>
        <div>
          <dt>Último acesso</dt>
          <dd>
            {usuario.ultimoAcesso
              ? formatarDataHora(usuario.ultimoAcesso)
              : 'Nunca entrou'}
          </dd>
        </div>
        <div>
          <dt>Sessões abertas agora</dt>
          <dd>{plural(usuario.sessoesAtivas, 'sessão', 'sessões')}</dd>
        </div>
        <div>
          <dt>Verificação em duas etapas</dt>
          <dd>
            {usuario.doisFatoresAtivo
              ? 'Ativa'
              : PERFIS[usuario.perfil].exigeDoisFatores
                ? 'Obrigatória — será configurada no próximo acesso'
                : 'Não exigida para este perfil'}
          </dd>
        </div>
        {usuario.situacao === 'bloqueado' && usuario.bloqueadoAte && (
          <div>
            <dt>Bloqueado até</dt>
            <dd>{formatarDataHora(usuario.bloqueadoAte)}</dd>
          </div>
        )}
      </dl>

      {retorno && (
        <Alert
          tom={retorno.tom}
          anuncio={retorno.tom === 'erro' ? 'assertivo' : 'educado'}
        >
          {retorno.texto}
        </Alert>
      )}

      {podeGerenciar && (
        <div className={styles.actions}>
          {usuario.situacao === 'pendente' &&
            botao('reenviar-convite', 'Reenviar convite')}
          {usuario.situacao === 'bloqueado' &&
            botao('desbloquear', 'Desbloquear acesso')}
          {usuario.situacao === 'ativo' &&
            botao('redefinir-senha', 'Enviar link de nova senha')}
          {usuario.sessoesAtivas > 0 &&
            botao('encerrar-sessoes', 'Encerrar sessões abertas', 'danger')}
          {usuario.situacao === 'inativo'
            ? botao('reativar', 'Reativar acesso')
            : !ehVoceMesmo && botao('desativar', 'Desativar acesso', 'danger')}
        </div>
      )}
      {ehVoceMesmo && (
        <p className={styles.factHint}>
          Você não pode desativar o seu próprio acesso.
        </p>
      )}

      <Modal
        aberto={confirmar === 'desativar'}
        papel="alertdialog"
        titulo={`Desativar o acesso de ${usuario.nome}?`}
        onFechar={() => setConfirmar(null)}
        acoes={
          <>
            <Button variant="outline" onClick={() => setConfirmar(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void executar('desativar')}>
              Desativar acesso
            </Button>
          </>
        }
      >
        <p>
          A pessoa não vai mais conseguir entrar no painel e as sessões abertas
          serão encerradas. O histórico de ações dela continua guardado na
          auditoria.
        </p>
        <p>Você pode reativar o acesso depois.</p>
      </Modal>

      <Modal
        aberto={confirmar === 'encerrar-sessoes'}
        papel="alertdialog"
        titulo="Encerrar todas as sessões?"
        onFechar={() => setConfirmar(null)}
        acoes={
          <>
            <Button variant="outline" onClick={() => setConfirmar(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => void executar('encerrar-sessoes')}
            >
              Encerrar sessões
            </Button>
          </>
        }
      >
        <p>
          O acesso de {usuario.nome} será encerrado em todos os aparelhos em até
          1 minuto. Use se o celular foi perdido ou houver suspeita de acesso
          indevido.
        </p>
      </Modal>
    </section>
  );
}
