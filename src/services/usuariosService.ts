import {
  encontrarConflitos,
  MODULOS,
  ORDEM_MODULOS,
} from '../constants/permissoes';
import type {
  DadosUsuario,
  FiltrosUsuarios,
  Paginado,
  PermissoesUsuario,
  Usuario,
} from '../types';
import { emailValido, normalizarTexto } from '../utils/texto';
import { ErroServico } from './erros';
import {
  lerBanco,
  liberarBloqueiosVencidos,
  salvarBanco,
} from './mock/bancoUsuariosMock';
import { gerarId, simularLatencia } from './mock/latencia';

/**
 * Serviço de gestão de usuários e perfis (T-21 / RF-003 / RF-063).
 *
 * Endpoints sugeridos para a API real:
 *   GET    /api/usuarios?busca=&perfil=&situacao=&pagina=&porPagina=
 *   GET    /api/usuarios/:id
 *   POST   /api/usuarios                 (cria e envia convite por e-mail)
 *   PUT    /api/usuarios/:id
 *   POST   /api/usuarios/:id/ativar | /desativar | /desbloquear
 *   POST   /api/usuarios/:id/encerrar-sessoes
 *   POST   /api/usuarios/:id/reenviar-convite | /redefinir-senha
 * Toda alteração deve gerar registro de auditoria no servidor (RF-065).
 */

export type CodigoErroUsuarios =
  | 'nao-encontrado'
  | 'email-duplicado'
  | 'dados-invalidos'
  | 'conflito-permissoes'
  | 'acao-nao-permitida';

function erro(codigo: CodigoErroUsuarios, mensagem: string) {
  return new ErroServico<CodigoErroUsuarios>(codigo, mensagem);
}

/** Remove ações inexistentes no módulo e garante "visualizar" quando há outra ação. */
function sanitizarPermissoes(permissoes: PermissoesUsuario): PermissoesUsuario {
  const limpas: PermissoesUsuario = {};
  for (const modulo of ORDEM_MODULOS) {
    const permitidas = MODULOS[modulo].acoes;
    const acoes = (permissoes[modulo] ?? []).filter((a) =>
      permitidas.includes(a),
    );
    if (acoes.length > 0) {
      limpas[modulo] = acoes.includes('visualizar')
        ? acoes
        : ['visualizar', ...acoes];
    }
  }
  return limpas;
}

function validar(dados: DadosUsuario, banco = lerBanco(), idAtual?: string) {
  if (dados.nome.trim().length < 3) {
    throw erro('dados-invalidos', 'Informe o nome completo.');
  }
  if (!emailValido(dados.email)) {
    throw erro('dados-invalidos', 'Informe um e-mail válido.');
  }
  const duplicado = banco.usuarios.some(
    (u) =>
      u.id !== idAtual &&
      u.email.toLowerCase() === dados.email.trim().toLowerCase(),
  );
  if (duplicado) {
    throw erro('email-duplicado', 'Já existe um usuário com este e-mail.');
  }
  if (encontrarConflitos(dados.permissoes).length > 0) {
    throw erro(
      'conflito-permissoes',
      'A mesma pessoa não pode elaborar, revisar e aprovar no mesmo módulo.',
    );
  }
}

export async function listarUsuarios(
  filtros: FiltrosUsuarios,
): Promise<Paginado<Usuario>> {
  await simularLatencia(350);
  const banco = lerBanco();
  liberarBloqueiosVencidos(banco);
  salvarBanco(banco);

  const termo = filtros.busca ? normalizarTexto(filtros.busca) : '';
  const filtrados = banco.usuarios
    .filter((u) => !filtros.perfil || u.perfil === filtros.perfil)
    .filter((u) => !filtros.situacao || u.situacao === filtros.situacao)
    .filter(
      (u) => !termo || normalizarTexto(`${u.nome} ${u.email}`).includes(termo),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

  const inicio = (filtros.pagina - 1) * filtros.porPagina;
  return {
    itens: filtrados.slice(inicio, inicio + filtros.porPagina),
    total: filtrados.length,
    pagina: filtros.pagina,
    porPagina: filtros.porPagina,
  };
}

export async function buscarUsuario(id: string): Promise<Usuario | null> {
  await simularLatencia(250);
  const banco = lerBanco();
  liberarBloqueiosVencidos(banco);
  return banco.usuarios.find((u) => u.id === id) ?? null;
}

export async function criarUsuario(dados: DadosUsuario): Promise<Usuario> {
  await simularLatencia(600);
  const banco = lerBanco();
  const normalizado = {
    ...dados,
    nome: dados.nome.trim(),
    email: dados.email.trim().toLowerCase(),
    permissoes: sanitizarPermissoes(dados.permissoes),
  };
  validar(normalizado, banco);

  const agora = new Date().toISOString();
  const usuario: Usuario = {
    id: gerarId('usr'),
    ...normalizado,
    situacao: 'pendente',
    doisFatoresAtivo: false,
    sessoesAtivas: 0,
    criadoEm: agora,
    atualizadoEm: agora,
  };
  banco.usuarios.push(usuario);
  banco.seguranca[usuario.id] = {
    senha: null,
    tentativasFalhas: 0,
    sessoes: [],
    exigeTrocaSenha: false,
    tokensRedefinicao: [gerarId('tok')],
  };
  salvarBanco(banco);
  return usuario;
}

export async function atualizarUsuario(
  id: string,
  dados: DadosUsuario,
  idUsuarioLogado: string,
): Promise<Usuario> {
  await simularLatencia(600);
  const banco = lerBanco();
  const usuario = banco.usuarios.find((u) => u.id === id);
  if (!usuario) throw erro('nao-encontrado', 'Usuário não encontrado.');

  const normalizado = {
    ...dados,
    nome: dados.nome.trim(),
    email: dados.email.trim().toLowerCase(),
    permissoes: sanitizarPermissoes(dados.permissoes),
  };
  validar(normalizado, banco, id);

  // Evita que a pessoa administradora tire o próprio acesso à gestão de usuários.
  if (
    id === idUsuarioLogado &&
    !normalizado.permissoes.usuarios?.includes('gerenciar')
  ) {
    throw erro(
      'acao-nao-permitida',
      'Você não pode remover a sua própria permissão de gerenciar usuários.',
    );
  }

  Object.assign(usuario, normalizado, {
    atualizadoEm: new Date().toISOString(),
  });
  salvarBanco(banco);
  return usuario;
}

async function alterar(
  id: string,
  alteracao: (usuario: Usuario, banco: ReturnType<typeof lerBanco>) => void,
): Promise<Usuario> {
  await simularLatencia(450);
  const banco = lerBanco();
  const usuario = banco.usuarios.find((u) => u.id === id);
  if (!usuario) throw erro('nao-encontrado', 'Usuário não encontrado.');
  alteracao(usuario, banco);
  usuario.atualizadoEm = new Date().toISOString();
  salvarBanco(banco);
  return usuario;
}

export function desativarUsuario(id: string, idUsuarioLogado: string) {
  if (id === idUsuarioLogado) {
    return Promise.reject(
      erro(
        'acao-nao-permitida',
        'Você não pode desativar o seu próprio acesso.',
      ),
    );
  }
  return alterar(id, (usuario, banco) => {
    usuario.situacao = 'inativo';
    banco.seguranca[id].sessoes = [];
  });
}

export function reativarUsuario(id: string) {
  return alterar(id, (usuario, banco) => {
    usuario.situacao = banco.seguranca[id].senha ? 'ativo' : 'pendente';
  });
}

export function desbloquearUsuario(id: string) {
  return alterar(id, (usuario, banco) => {
    usuario.situacao = 'ativo';
    usuario.bloqueadoAte = undefined;
    banco.seguranca[id].tentativasFalhas = 0;
  });
}

/** Encerramento remoto de todas as sessões (RNF-SEG-03). */
export function encerrarSessoes(id: string) {
  return alterar(id, (_usuario, banco) => {
    banco.seguranca[id].sessoes = [];
  });
}

export function reenviarConvite(id: string) {
  return alterar(id, (_usuario, banco) => {
    banco.seguranca[id].tokensRedefinicao = [gerarId('tok')];
  });
}

export function enviarRedefinicaoSenha(id: string) {
  return alterar(id, (_usuario, banco) => {
    banco.seguranca[id].tokensRedefinicao = [gerarId('tok')];
  });
}
