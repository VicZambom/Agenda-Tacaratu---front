import type {
  AcaoPermissao,
  ModuloSistema,
  PerfilUsuario,
  PermissoesUsuario,
  SituacaoAcesso,
} from '../types';

/**
 * Catálogo de perfis, módulos e permissões do painel (RF-003 / RF-063).
 * Este arquivo é a "fonte da verdade" do front; o back-end deve expor a mesma
 * matriz e aplicar as regras de novo (o front só orienta e esconde o que não
 * é permitido — quem garante a segurança é o servidor).
 */

export interface DefinicaoPerfil {
  rotulo: string;
  /** Quem costuma usar o perfil (Tabela 6 da especificação). */
  quemUsa: string;
  descricao: string;
  /** RNF-SEG-10: perfis de aprovação e administração exigem dois fatores. */
  exigeDoisFatores: boolean;
}

export const PERFIS: Record<PerfilUsuario, DefinicaoPerfil> = {
  editor: {
    rotulo: 'Editor',
    quemUsa: 'Agente comunitário de saúde ou profissional municipal',
    descricao:
      'Cria e atualiza conteúdos, campanhas e lançamentos da agenda. Não publica sem aprovação.',
    exigeDoisFatores: false,
  },
  revisor: {
    rotulo: 'Revisor técnico',
    quemUsa: 'Profissional de saúde indicado pela Secretaria',
    descricao:
      'Revisa conteúdos e campanhas antes da aprovação e responde mensagens do cidadão.',
    exigeDoisFatores: false,
  },
  aprovador: {
    rotulo: 'Gestor (aprovador)',
    quemUsa: 'Gestão da Secretaria Municipal de Saúde',
    descricao:
      'Aprova e publica conteúdos, campanhas e agenda; acompanha indicadores e pedidos.',
    exigeDoisFatores: true,
  },
  administrador: {
    rotulo: 'Administrador técnico',
    quemUsa: 'Equipe de tecnologia da plataforma',
    descricao:
      'Gerencia usuários, perfis, configurações e auditoria. Não aprova conteúdo de saúde.',
    exigeDoisFatores: true,
  },
};

export const ORDEM_PERFIS: PerfilUsuario[] = [
  'editor',
  'revisor',
  'aprovador',
  'administrador',
];

export const ROTULOS_ACAO: Record<AcaoPermissao, string> = {
  visualizar: 'Ver',
  editar: 'Criar e editar',
  revisar: 'Revisar',
  aprovar: 'Aprovar e publicar',
  gerenciar: 'Gerenciar',
};

export const ORDEM_ACOES: AcaoPermissao[] = [
  'visualizar',
  'editar',
  'revisar',
  'aprovar',
  'gerenciar',
];

export interface DefinicaoModulo {
  rotulo: string;
  descricao: string;
  /** Ações que fazem sentido neste módulo; as outras ficam indisponíveis. */
  acoes: AcaoPermissao[];
  /** Módulos com fluxo editorial exigem separação de funções (RNF-SEG-04). */
  fluxoEditorial: boolean;
}

export const MODULOS: Record<ModuloSistema, DefinicaoModulo> = {
  conteudos: {
    rotulo: 'Conteúdos',
    descricao: 'Biblioteca de conteúdos educativos',
    acoes: ['visualizar', 'editar', 'revisar', 'aprovar'],
    fluxoEditorial: true,
  },
  campanhas: {
    rotulo: 'Campanhas',
    descricao: 'Campanhas de saúde e calendário',
    acoes: ['visualizar', 'editar', 'revisar', 'aprovar'],
    fluxoEditorial: true,
  },
  agenda: {
    rotulo: 'Agenda',
    descricao: 'Lançamentos da agenda de serviços',
    acoes: ['visualizar', 'editar', 'aprovar'],
    fluxoEditorial: true,
  },
  diretorio: {
    rotulo: 'Diretório',
    descricao: 'Unidades, serviços e horários',
    acoes: ['visualizar', 'editar', 'aprovar'],
    fluxoEditorial: true,
  },
  pedidos: {
    rotulo: 'Pedidos de agendamento',
    descricao: 'Fila de pedidos enviados pelo cidadão',
    acoes: ['visualizar', 'gerenciar'],
    fluxoEditorial: false,
  },
  mensagens: {
    rotulo: 'Mensagens',
    descricao: 'Dúvidas e relatos recebidos',
    acoes: ['visualizar', 'gerenciar'],
    fluxoEditorial: false,
  },
  relatorios: {
    rotulo: 'Relatórios',
    descricao: 'Indicadores e exportações',
    acoes: ['visualizar', 'gerenciar'],
    fluxoEditorial: false,
  },
  usuarios: {
    rotulo: 'Usuários e perfis',
    descricao: 'Cadastro, perfis e permissões',
    acoes: ['visualizar', 'gerenciar'],
    fluxoEditorial: false,
  },
  auditoria: {
    rotulo: 'Auditoria',
    descricao: 'Registro de ações no painel',
    acoes: ['visualizar'],
    fluxoEditorial: false,
  },
  configuracoes: {
    rotulo: 'Configurações',
    descricao: 'Textos institucionais, contatos e regras',
    acoes: ['visualizar', 'gerenciar'],
    fluxoEditorial: false,
  },
};

export const ORDEM_MODULOS = Object.keys(MODULOS) as ModuloSistema[];

/**
 * Permissões padrão de cada perfil, seguindo o menor privilégio (RNF-SEG-04).
 * O administrador pode ajustar por usuário, mas a tela sinaliza o desvio.
 */
export const PERMISSOES_PADRAO: Record<PerfilUsuario, PermissoesUsuario> = {
  editor: {
    conteudos: ['visualizar', 'editar'],
    campanhas: ['visualizar', 'editar'],
    agenda: ['visualizar', 'editar'],
    diretorio: ['visualizar', 'editar'],
    pedidos: ['visualizar'],
  },
  revisor: {
    conteudos: ['visualizar', 'revisar'],
    campanhas: ['visualizar', 'revisar'],
    agenda: ['visualizar'],
    diretorio: ['visualizar'],
    mensagens: ['visualizar', 'gerenciar'],
  },
  aprovador: {
    conteudos: ['visualizar', 'aprovar'],
    campanhas: ['visualizar', 'aprovar'],
    agenda: ['visualizar', 'aprovar'],
    diretorio: ['visualizar', 'aprovar'],
    pedidos: ['visualizar', 'gerenciar'],
    mensagens: ['visualizar', 'gerenciar'],
    relatorios: ['visualizar', 'gerenciar'],
    auditoria: ['visualizar'],
  },
  administrador: {
    usuarios: ['visualizar', 'gerenciar'],
    auditoria: ['visualizar'],
    configuracoes: ['visualizar', 'gerenciar'],
    relatorios: ['visualizar'],
  },
};

export const ROTULOS_SITUACAO_ACESSO: Record<
  SituacaoAcesso,
  { rotulo: string; descricao: string }
> = {
  ativo: { rotulo: 'Ativo', descricao: 'Pode entrar no painel.' },
  pendente: {
    rotulo: 'Convite pendente',
    descricao: 'Ainda não criou a senha pelo convite enviado.',
  },
  bloqueado: {
    rotulo: 'Bloqueado',
    descricao: 'Bloqueado por tentativas de acesso sem sucesso.',
  },
  inativo: {
    rotulo: 'Desativado',
    descricao: 'Acesso desligado pela administração.',
  },
};

/** Ações que não podem coexistir no mesmo módulo editorial (RNF-SEG-04). */
const ACOES_SEGREGADAS: AcaoPermissao[] = ['editar', 'revisar', 'aprovar'];

export interface ConflitoPermissao {
  modulo: ModuloSistema;
  acoes: AcaoPermissao[];
}

/** Lista os módulos em que o mesmo usuário elabora, revisa e/ou aprova. */
export function encontrarConflitos(
  permissoes: PermissoesUsuario,
): ConflitoPermissao[] {
  return ORDEM_MODULOS.flatMap((modulo) => {
    if (!MODULOS[modulo].fluxoEditorial) return [];
    const acoes = (permissoes[modulo] ?? []).filter((acao) =>
      ACOES_SEGREGADAS.includes(acao),
    );
    return acoes.length > 1 ? [{ modulo, acoes }] : [];
  });
}

/** Verdadeiro quando as permissões são exatamente as do perfil. */
export function permissoesIguaisAoPadrao(
  perfil: PerfilUsuario,
  permissoes: PermissoesUsuario,
): boolean {
  const padrao = PERMISSOES_PADRAO[perfil];
  return ORDEM_MODULOS.every((modulo) => {
    const a = [...(padrao[modulo] ?? [])].sort().join();
    const b = [...(permissoes[modulo] ?? [])].sort().join();
    return a === b;
  });
}

/** Cópia profunda das permissões padrão (evita alterar a constante). */
export function copiarPermissoesPadrao(
  perfil: PerfilUsuario,
): PermissoesUsuario {
  return Object.fromEntries(
    Object.entries(PERMISSOES_PADRAO[perfil]).map(([modulo, acoes]) => [
      modulo,
      [...(acoes ?? [])],
    ]),
  );
}

export function temPermissao(
  permissoes: PermissoesUsuario | undefined,
  modulo: ModuloSistema,
  acao: AcaoPermissao = 'visualizar',
): boolean {
  return Boolean(permissoes?.[modulo]?.includes(acao));
}
