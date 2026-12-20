import { copiarPermissoesPadrao } from '../../constants/permissoes';
import type { PerfilUsuario, Usuario } from '../../types';

/**
 * "BANCO DE DADOS" FICTÍCIO DE USUÁRIOS — SOMENTE PARA DESENVOLVIMENTO.
 *
 * Simula o servidor: guarda usuários, senhas de demonstração, tentativas de
 * login e sessões ativas no localStorage, para que o bloqueio e o
 * encerramento remoto de sessão possam ser testados entre abas.
 *
 * ATENÇÃO (RNF-SEG-02 / RNF-SEG-09): no sistema real a senha NUNCA chega ao
 * front-end nem fica em texto puro. Ela é guardada no servidor com hash
 * resistente a força bruta (ex.: Argon2id ou bcrypt) e sal único por usuário.
 * As senhas abaixo são de demonstração e não valem em nenhum ambiente real.
 */

const CHAVE_BANCO = 'agenda-tacaratu:mock-usuarios:v1';

/** Senha de demonstração usada por todos os usuários de teste. */
export const SENHA_DEMONSTRACAO = 'Tacaratu@2026!';
/** Código de dois fatores aceito no ambiente de demonstração. */
export const CODIGO_2FA_DEMONSTRACAO = '123456';

export interface RegistroSeguranca {
  senha: string | null;
  tentativasFalhas: number;
  sessoes: string[];
  exigeTrocaSenha: boolean;
  tokensRedefinicao: string[];
}

export interface BancoUsuarios {
  usuarios: Usuario[];
  seguranca: Record<string, RegistroSeguranca>;
  desafios2fa: Record<string, { usuarioId: string; expiraEm: number }>;
}

interface Semente {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  unidadeId?: string;
  situacao: Usuario['situacao'];
  doisFatoresAtivo?: boolean;
  ultimoAcessoDiasAtras?: number;
  comSenha?: boolean;
}

const SEMENTES: Semente[] = [
  {
    id: 'usr-editora',
    nome: 'Joana Ferreira Lima',
    email: 'editora@exemplo.gov.br',
    perfil: 'editor',
    unidadeId: 'ubs-exemplo-sede',
    situacao: 'ativo',
    ultimoAcessoDiasAtras: 0,
    comSenha: true,
  },
  {
    id: 'usr-revisor',
    nome: 'Carlos Henrique Souza',
    email: 'revisor@exemplo.gov.br',
    perfil: 'revisor',
    situacao: 'ativo',
    ultimoAcessoDiasAtras: 1,
    comSenha: true,
  },
  {
    id: 'usr-gestora',
    nome: 'Helena Martins Rocha',
    email: 'gestora@exemplo.gov.br',
    perfil: 'aprovador',
    situacao: 'ativo',
    doisFatoresAtivo: true,
    ultimoAcessoDiasAtras: 0,
    comSenha: true,
  },
  {
    id: 'usr-admin',
    nome: 'Rafael Gomes Bezerra',
    email: 'admin@exemplo.gov.br',
    perfil: 'administrador',
    situacao: 'ativo',
    doisFatoresAtivo: true,
    ultimoAcessoDiasAtras: 0,
    comSenha: true,
  },
  {
    id: 'usr-acs-1',
    nome: 'Antônia Pereira dos Santos',
    email: 'antonia.santos@exemplo.gov.br',
    perfil: 'editor',
    unidadeId: 'ubs-exemplo-rural',
    situacao: 'ativo',
    ultimoAcessoDiasAtras: 3,
    comSenha: true,
  },
  {
    id: 'usr-acs-2',
    nome: 'José Carlos Nascimento',
    email: 'jose.nascimento@exemplo.gov.br',
    perfil: 'editor',
    unidadeId: 'ubs-exemplo-distrito',
    situacao: 'bloqueado',
    ultimoAcessoDiasAtras: 6,
    comSenha: true,
  },
  {
    id: 'usr-acs-3',
    nome: 'Francisca Alves Moura',
    email: 'francisca.moura@exemplo.gov.br',
    perfil: 'editor',
    unidadeId: 'ubs-exemplo-sede',
    situacao: 'pendente',
  },
  {
    id: 'usr-enf-1',
    nome: 'Luciana Barbosa Teixeira',
    email: 'luciana.teixeira@exemplo.gov.br',
    perfil: 'revisor',
    unidadeId: 'ubs-exemplo-distrito',
    situacao: 'ativo',
    ultimoAcessoDiasAtras: 2,
    comSenha: true,
  },
  {
    id: 'usr-enf-2',
    nome: 'Marcos Vinícius Cardoso',
    email: 'marcos.cardoso@exemplo.gov.br',
    perfil: 'revisor',
    unidadeId: 'ubs-exemplo-rural',
    situacao: 'inativo',
    ultimoAcessoDiasAtras: 40,
    comSenha: true,
  },
  {
    id: 'usr-acs-4',
    nome: 'Sebastião Ribeiro Costa',
    email: 'sebastiao.costa@exemplo.gov.br',
    perfil: 'editor',
    unidadeId: 'ubs-exemplo-distrito',
    situacao: 'ativo',
    ultimoAcessoDiasAtras: 1,
    comSenha: true,
  },
  {
    id: 'usr-acs-5',
    nome: 'Maria do Socorro Araújo',
    email: 'socorro.araujo@exemplo.gov.br',
    perfil: 'editor',
    unidadeId: 'ubs-exemplo-rural',
    situacao: 'ativo',
    ultimoAcessoDiasAtras: 5,
    comSenha: true,
  },
  {
    id: 'usr-gestor-2',
    nome: 'Paulo Roberto Melo',
    email: 'paulo.melo@exemplo.gov.br',
    perfil: 'aprovador',
    situacao: 'pendente',
  },
  {
    id: 'usr-acs-6',
    nome: 'Raimunda Oliveira Cruz',
    email: 'raimunda.cruz@exemplo.gov.br',
    perfil: 'editor',
    unidadeId: 'ubs-exemplo-sede',
    situacao: 'ativo',
    ultimoAcessoDiasAtras: 9,
    comSenha: true,
  },
];

function criarBancoInicial(): BancoUsuarios {
  const agora = Date.now();
  const dia = 24 * 60 * 60 * 1000;
  const banco: BancoUsuarios = { usuarios: [], seguranca: {}, desafios2fa: {} };

  for (const s of SEMENTES) {
    const criadoEm = new Date(agora - 60 * dia).toISOString();
    banco.usuarios.push({
      id: s.id,
      nome: s.nome,
      email: s.email,
      perfil: s.perfil,
      unidadeId: s.unidadeId,
      permissoes: copiarPermissoesPadrao(s.perfil),
      situacao: s.situacao,
      doisFatoresAtivo: Boolean(s.doisFatoresAtivo),
      ultimoAcesso:
        s.ultimoAcessoDiasAtras === undefined
          ? undefined
          : new Date(
              agora - s.ultimoAcessoDiasAtras * dia - 3 * 3600 * 1000,
            ).toISOString(),
      bloqueadoAte:
        s.situacao === 'bloqueado'
          ? new Date(agora + 15 * 60 * 1000).toISOString()
          : undefined,
      sessoesAtivas: 0,
      criadoEm,
      atualizadoEm: criadoEm,
    });
    banco.seguranca[s.id] = {
      senha: s.comSenha ? SENHA_DEMONSTRACAO : null,
      tentativasFalhas: s.situacao === 'bloqueado' ? 5 : 0,
      sessoes: [],
      exigeTrocaSenha: false,
      tokensRedefinicao: [],
    };
  }
  return banco;
}

export function lerBanco(): BancoUsuarios {
  try {
    const salvo = window.localStorage.getItem(CHAVE_BANCO);
    if (salvo) return JSON.parse(salvo) as BancoUsuarios;
  } catch {
    // Dados corrompidos: recria o banco de demonstração.
  }
  const banco = criarBancoInicial();
  salvarBanco(banco);
  return banco;
}

export function salvarBanco(banco: BancoUsuarios): void {
  // Mantém o contador de sessões exibido na tabela coerente com o registro.
  banco.usuarios.forEach((u) => {
    u.sessoesAtivas = banco.seguranca[u.id]?.sessoes.length ?? 0;
  });
  window.localStorage.setItem(CHAVE_BANCO, JSON.stringify(banco));
}

/** Apaga os dados de demonstração (útil para recomeçar os testes). */
export function resetarBancoDemonstracao(): void {
  window.localStorage.removeItem(CHAVE_BANCO);
}

/** Desbloqueia automaticamente contas cujo bloqueio temporário já venceu. */
export function liberarBloqueiosVencidos(banco: BancoUsuarios): void {
  const agora = Date.now();
  banco.usuarios.forEach((u) => {
    if (
      u.situacao === 'bloqueado' &&
      u.bloqueadoAte &&
      Date.parse(u.bloqueadoAte) <= agora
    ) {
      u.situacao = 'ativo';
      u.bloqueadoAte = undefined;
      banco.seguranca[u.id].tentativasFalhas = 0;
    }
  });
}
