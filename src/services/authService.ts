import { PERFIS } from '../constants/permissoes';
import {
  MAXIMO_TENTATIVAS_LOGIN,
  TEMPO_BLOQUEIO_MS,
} from '../constants/seguranca';
import type { CodigoErroAuth, ResultadoLogin, Sessao, Usuario } from '../types';
import { avaliarSenha } from '../utils/senha';
import { mascararEmail } from '../utils/texto';
import { ErroServico } from './erros';
import {
  CODIGO_2FA_DEMONSTRACAO,
  type BancoUsuarios,
  criarTokenRedefinicao,
  definirSenha,
  descartarToken,
  lerBanco,
  liberarBloqueiosVencidos,
  salvarBanco,
  senhaConfere,
  usuarioDoToken as idDoToken,
} from './mock/bancoUsuariosMock';
import { gerarId, simularLatencia } from './mock/latencia';

/**
 * Serviço de autenticação do painel (T-13 / RF-004 / RNF-SEG-03 / RNF-SEG-10).
 *
 * IMPORTANTE para a integração real:
 * - Use cookie de sessão HttpOnly + Secure + SameSite emitido pelo servidor;
 *   não guarde token de acesso em localStorage (risco de XSS — RNF-SEG-05).
 * - Bloqueio por tentativas, expiração e encerramento remoto são aplicados no
 *   servidor. O front apenas reflete o estado e orienta a pessoa.
 * - Endpoints sugeridos: POST /auth/login, POST /auth/2fa, POST /auth/logout,
 *   GET /auth/sessao, POST /auth/recuperar-senha, POST /auth/redefinir-senha,
 *   POST /auth/alterar-senha.
 */

type ErroAuth = ErroServico<CodigoErroAuth>;

function erro(
  codigo: CodigoErroAuth,
  mensagem: string,
  detalhes?: Record<string, unknown>,
): ErroAuth {
  return new ErroServico(codigo, mensagem, detalhes);
}

/** Mensagem única para e-mail inexistente ou senha errada (evita enumeração). */
const MENSAGEM_CREDENCIAIS =
  'E-mail ou senha incorretos. Confira os dados e tente de novo.';

function criarSessao(banco: BancoUsuarios, usuario: Usuario): Sessao {
  const sessaoId = gerarId('ses');
  const seguranca = banco.seguranca[usuario.id];
  seguranca.sessoes.push(sessaoId);
  seguranca.tentativasFalhas = 0;
  usuario.ultimoAcesso = new Date().toISOString();
  salvarBanco(banco);

  return {
    sessaoId,
    iniciadaEm: new Date().toISOString(),
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
      unidadeId: usuario.unidadeId,
      permissoes: usuario.permissoes,
      exigeTrocaSenha: seguranca.exigeTrocaSenha,
    },
  };
}

function minutosRestantes(ate: string) {
  return Math.max(1, Math.ceil((Date.parse(ate) - Date.now()) / 60000));
}

export async function entrar(
  email: string,
  senha: string,
): Promise<ResultadoLogin> {
  await simularLatencia(600);
  const banco = lerBanco();
  liberarBloqueiosVencidos(banco);

  const usuario = banco.usuarios.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );

  if (!usuario) {
    throw erro('credenciais-invalidas', MENSAGEM_CREDENCIAIS);
  }

  if (usuario.situacao === 'bloqueado' && usuario.bloqueadoAte) {
    throw erro(
      'conta-bloqueada',
      `Acesso bloqueado por segurança após várias tentativas. Tente de novo em ${minutosRestantes(usuario.bloqueadoAte)} minutos ou crie uma nova senha.`,
      { bloqueadoAte: usuario.bloqueadoAte },
    );
  }

  const seguranca = banco.seguranca[usuario.id];

  if (!senhaConfere(banco, usuario.id, senha)) {
    seguranca.tentativasFalhas += 1;
    if (seguranca.tentativasFalhas >= MAXIMO_TENTATIVAS_LOGIN) {
      usuario.situacao = 'bloqueado';
      usuario.bloqueadoAte = new Date(
        Date.now() + TEMPO_BLOQUEIO_MS,
      ).toISOString();
      salvarBanco(banco);
      throw erro(
        'conta-bloqueada',
        `Acesso bloqueado por segurança após ${MAXIMO_TENTATIVAS_LOGIN} tentativas. Tente de novo em ${minutosRestantes(usuario.bloqueadoAte)} minutos ou crie uma nova senha.`,
        { bloqueadoAte: usuario.bloqueadoAte },
      );
    }
    salvarBanco(banco);
    throw erro('credenciais-invalidas', MENSAGEM_CREDENCIAIS);
  }

  if (usuario.situacao === 'inativo' || usuario.situacao === 'pendente') {
    throw erro(
      'conta-inativa',
      usuario.situacao === 'pendente'
        ? 'Seu acesso ainda não foi ativado. Use o link do convite enviado ao seu e-mail.'
        : 'Seu acesso está desativado. Procure a administração da plataforma.',
    );
  }

  // RNF-SEG-10: dois fatores obrigatórios para aprovação e administração.
  if (PERFIS[usuario.perfil].exigeDoisFatores || usuario.doisFatoresAtivo) {
    const desafioId = gerarId('2fa');
    banco.desafios2fa[desafioId] = {
      usuarioId: usuario.id,
      expiraEm: Date.now() + 5 * 60 * 1000,
    };
    salvarBanco(banco);
    return {
      tipo: 'segundo-fator',
      desafioId,
      emailMascarado: mascararEmail(usuario.email),
    };
  }

  return { tipo: 'sucesso', sessao: criarSessao(banco, usuario) };
}

export async function confirmarSegundoFator(
  desafioId: string,
  codigo: string,
): Promise<Sessao> {
  await simularLatencia(500);
  const banco = lerBanco();
  const desafio = banco.desafios2fa[desafioId];

  if (!desafio || desafio.expiraEm < Date.now()) {
    delete banco.desafios2fa[desafioId];
    salvarBanco(banco);
    throw erro(
      'desafio-expirado',
      'O tempo para digitar o código acabou. Entre com e-mail e senha de novo.',
    );
  }

  if (codigo !== CODIGO_2FA_DEMONSTRACAO) {
    throw erro(
      'codigo-invalido',
      'Código incorreto. Confira os 6 números no aplicativo autenticador.',
    );
  }

  const usuario = banco.usuarios.find((u) => u.id === desafio.usuarioId);
  delete banco.desafios2fa[desafioId];
  if (!usuario) {
    throw erro('desafio-expirado', 'Entre com e-mail e senha de novo.');
  }
  return criarSessao(banco, usuario);
}

export async function sair(sessao: Sessao): Promise<void> {
  await simularLatencia(150);
  const banco = lerBanco();
  const seguranca = banco.seguranca[sessao.usuario.id];
  if (seguranca) {
    seguranca.sessoes = seguranca.sessoes.filter(
      (id) => id !== sessao.sessaoId,
    );
    salvarBanco(banco);
  }
}

/** Confere se a sessão continua válida (ex.: não foi encerrada remotamente). */
export async function validarSessao(sessao: Sessao): Promise<boolean> {
  const banco = lerBanco();
  const usuario = banco.usuarios.find((u) => u.id === sessao.usuario.id);
  const seguranca = banco.seguranca[sessao.usuario.id];
  return Boolean(
    usuario &&
    usuario.situacao === 'ativo' &&
    seguranca?.sessoes.includes(sessao.sessaoId),
  );
}

/**
 * Pede o link de redefinição. A resposta é sempre a mesma, exista ou não o
 * e-mail, para não revelar quem tem cadastro.
 * Em desenvolvimento devolve o link para facilitar os testes.
 */
export async function solicitarRecuperacao(
  email: string,
): Promise<{ linkDemonstracao?: string }> {
  await simularLatencia(700);
  const banco = lerBanco();
  const usuario = banco.usuarios.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!usuario || usuario.situacao === 'inativo') return {};

  const token = criarTokenRedefinicao(usuario.id);
  return import.meta.env.DEV
    ? { linkDemonstracao: `/painel/redefinir-senha?token=${token}` }
    : {};
}

function usuarioDoToken(banco: BancoUsuarios, token: string) {
  const id = idDoToken(token);
  return id ? banco.usuarios.find((u) => u.id === id) : undefined;
}

export async function validarTokenRedefinicao(
  token: string,
): Promise<{ email: string; nome: string } | null> {
  await simularLatencia(300);
  const usuario = usuarioDoToken(lerBanco(), token);
  return usuario ? { email: usuario.email, nome: usuario.nome } : null;
}

function garantirSenhaForte(senha: string, usuario: Usuario) {
  if (!avaliarSenha(senha, usuario).valida) {
    throw erro('senha-fraca', 'A nova senha não atende a todos os requisitos.');
  }
}

export async function redefinirSenha(
  token: string,
  novaSenha: string,
): Promise<void> {
  await simularLatencia(600);
  const banco = lerBanco();
  const usuario = usuarioDoToken(banco, token);
  if (!usuario) {
    throw erro(
      'token-invalido',
      'Este link não vale mais. Peça um novo link de redefinição.',
    );
  }
  garantirSenhaForte(novaSenha, usuario);

  const seguranca = banco.seguranca[usuario.id];
  definirSenha(banco, usuario.id, novaSenha);
  descartarToken(token);
  seguranca.tentativasFalhas = 0;
  seguranca.sessoes = []; // Troca de senha encerra as outras sessões.
  seguranca.exigeTrocaSenha = false;
  if (usuario.situacao === 'bloqueado' || usuario.situacao === 'pendente') {
    usuario.situacao = 'ativo';
    usuario.bloqueadoAte = undefined;
  }
  usuario.atualizadoEm = new Date().toISOString();
  salvarBanco(banco);
}

export async function alterarSenha(
  sessao: Sessao,
  senhaAtual: string,
  novaSenha: string,
): Promise<void> {
  await simularLatencia(600);
  const banco = lerBanco();
  const usuario = banco.usuarios.find((u) => u.id === sessao.usuario.id);
  const seguranca = banco.seguranca[sessao.usuario.id];
  if (!usuario || !seguranca) {
    throw erro('token-invalido', 'Sua sessão terminou. Entre de novo.');
  }
  if (!senhaConfere(banco, usuario.id, senhaAtual)) {
    throw erro('senha-atual-incorreta', 'A senha atual está incorreta.');
  }
  if (senhaAtual === novaSenha) {
    throw erro('senha-fraca', 'A nova senha precisa ser diferente da atual.');
  }
  garantirSenhaForte(novaSenha, usuario);

  definirSenha(banco, usuario.id, novaSenha);
  seguranca.exigeTrocaSenha = false;
  // Mantém só a sessão atual; as demais são encerradas por segurança.
  seguranca.sessoes = seguranca.sessoes.filter((id) => id === sessao.sessaoId);
  usuario.atualizadoEm = new Date().toISOString();
  salvarBanco(banco);
}
