import { lazy, Suspense, type ReactNode } from 'react';
import { Skeleton } from '../components/Skeleton/Skeleton';
import { AuthProvider } from '../contexts/AuthProvider';
import type { AcaoPermissao, ModuloSistema } from '../types';
import { useLinksInternos, useRota } from './navegacao';
import { RotaProtegida } from './RotaProtegida';

/*
 * Painel da equipe (/painel/...). O main.tsx só carrega este arquivo quando o
 * endereço começa com /painel: quem consulta a agenda pública não baixa o
 * código administrativo (conexões lentas — RNF-DES / RES-08).
 */

const AuthLayout = lazy(() =>
  import('../layouts/AuthLayout/AuthLayout').then((m) => ({
    default: m.AuthLayout,
  })),
);
const AdminLayout = lazy(() =>
  import('../layouts/AdminLayout/AdminLayout').then((m) => ({
    default: m.AdminLayout,
  })),
);
const LoginPage = lazy(() =>
  import('../pages/Auth/LoginPage').then((m) => ({ default: m.LoginPage })),
);
const RecuperarSenhaPage = lazy(() =>
  import('../pages/Auth/RecuperarSenhaPage').then((m) => ({
    default: m.RecuperarSenhaPage,
  })),
);
const RedefinirSenhaPage = lazy(() =>
  import('../pages/Auth/RedefinirSenhaPage').then((m) => ({
    default: m.RedefinirSenhaPage,
  })),
);
const InicioPainelPage = lazy(() =>
  import('../pages/Painel/InicioPainelPage').then((m) => ({
    default: m.InicioPainelPage,
  })),
);
const AlterarSenhaPage = lazy(() =>
  import('../pages/Painel/AlterarSenhaPage').then((m) => ({
    default: m.AlterarSenhaPage,
  })),
);
const EmConstrucaoPage = lazy(() =>
  import('../pages/Painel/EmConstrucaoPage').then((m) => ({
    default: m.EmConstrucaoPage,
  })),
);
const UsuariosPage = lazy(() =>
  import('../pages/Painel/Usuarios/UsuariosPage').then((m) => ({
    default: m.UsuariosPage,
  })),
);
const UsuarioFormPage = lazy(() =>
  import('../pages/Painel/Usuarios/UsuarioFormPage').then((m) => ({
    default: m.UsuarioFormPage,
  })),
);
const AgendaAdminPage = lazy(() =>
  import('../pages/Painel/Agenda/AgendaAdminPage').then((m) => ({
    default: m.AgendaAdminPage,
  })),
);
const LancamentoFormPage = lazy(() =>
  import('../pages/Painel/Agenda/LancamentoFormPage').then((m) => ({
    default: m.LancamentoFormPage,
  })),
);
const DiretorioPage = lazy(() =>
  import('../pages/Painel/Diretorio/DiretorioPage').then((m) => ({
    default: m.DiretorioPage,
  })),
);
const UnidadeFormPage = lazy(() =>
  import('../pages/Painel/Diretorio/UnidadeFormPage').then((m) => ({
    default: m.UnidadeFormPage,
  })),
);
const ConfiguracoesPage = lazy(() =>
  import('../pages/Painel/Configuracoes/ConfiguracoesPage').then((m) => ({
    default: m.ConfiguracoesPage,
  })),
);
const PerfisPage = lazy(() =>
  import('../pages/Painel/Usuarios/PerfisPage').then((m) => ({
    default: m.PerfisPage,
  })),
);

function Carregando({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Skeleton cartoes={2} rotulo="Carregando a página" />}>
      {children}
    </Suspense>
  );
}

/** Módulos do painel que ainda serão construídos (telas da seção 7). */
const MODULOS_EM_CONSTRUCAO: Record<
  string,
  { modulo: ModuloSistema; titulo: string; tela: string }
> = {
  conteudos: { modulo: 'conteudos', titulo: 'Conteúdos', tela: 'T-15' },
  campanhas: { modulo: 'campanhas', titulo: 'Campanhas', tela: 'T-18' },
  pedidos: {
    modulo: 'pedidos',
    titulo: 'Pedidos de agendamento',
    tela: 'T-26',
  },
  mensagens: {
    modulo: 'mensagens',
    titulo: 'Caixa de mensagens',
    tela: 'T-22',
  },
  relatorios: {
    modulo: 'relatorios',
    titulo: 'Painel de indicadores',
    tela: 'T-14',
  },
  auditoria: { modulo: 'auditoria', titulo: 'Auditoria', tela: 'T-23' },
};

interface PaginaPainel {
  elemento: ReactNode;
  permissao?: { modulo: ModuloSistema; acao?: AcaoPermissao };
}

/** Escolhe a tela do painel pelo endereço (/painel/<trecho>). */
function paginaDoPainel(caminho: string): PaginaPainel {
  const partes = caminho.split('/').filter(Boolean);
  const [secao, item] = partes;

  if (!secao) return { elemento: <InicioPainelPage /> };
  if (secao === 'alterar-senha' && !item) {
    return { elemento: <AlterarSenhaPage /> };
  }

  // T-21 — Usuários e perfis (RF-003 / RF-063)
  if (secao === 'usuarios' && partes.length <= 2) {
    if (!item) {
      return {
        elemento: <UsuariosPage />,
        permissao: { modulo: 'usuarios' },
      };
    }
    if (item === 'perfis') {
      return { elemento: <PerfisPage />, permissao: { modulo: 'usuarios' } };
    }
    if (item === 'novo') {
      return {
        elemento: <UsuarioFormPage />,
        permissao: { modulo: 'usuarios', acao: 'gerenciar' },
      };
    }
    return {
      // key: ao trocar de usuário, o formulário começa do zero
      elemento: <UsuarioFormPage key={item} id={decodeURIComponent(item)} />,
      permissao: { modulo: 'usuarios' },
    };
  }

  // T-19 — Gestão da agenda (RF-016 / RF-058 / RF-014)
  if (secao === 'agenda' && partes.length <= 2) {
    if (!item) {
      return {
        elemento: <AgendaAdminPage />,
        permissao: { modulo: 'agenda' },
      };
    }
    if (item === 'novo') {
      return {
        elemento: <LancamentoFormPage />,
        permissao: { modulo: 'agenda', acao: 'editar' },
      };
    }
    return {
      // key: ao trocar de lançamento, o formulário começa do zero
      elemento: <LancamentoFormPage key={item} id={decodeURIComponent(item)} />,
      permissao: { modulo: 'agenda' },
    };
  }

  // T-20 — Gestão do diretório (RF-035 a RF-039 / RF-086)
  if (secao === 'diretorio' && partes.length <= 2) {
    if (!item) {
      return {
        elemento: <DiretorioPage />,
        permissao: { modulo: 'diretorio' },
      };
    }
    if (item === 'nova') {
      return {
        elemento: <UnidadeFormPage />,
        permissao: { modulo: 'diretorio', acao: 'editar' },
      };
    }
    return {
      // key: ao trocar de unidade, o formulário começa do zero
      elemento: <UnidadeFormPage key={item} id={decodeURIComponent(item)} />,
      permissao: { modulo: 'diretorio' },
    };
  }

  // T-24 — Configurações institucionais (RF-075 / RF-084)
  if (secao === 'configuracoes' && !item) {
    return {
      elemento: <ConfiguracoesPage />,
      permissao: { modulo: 'configuracoes' },
    };
  }

  const emConstrucao = !item ? MODULOS_EM_CONSTRUCAO[secao] : undefined;
  if (emConstrucao) {
    return {
      elemento: (
        <EmConstrucaoPage
          titulo={emConstrucao.titulo}
          tela={emConstrucao.tela}
        />
      ),
      permissao: { modulo: emConstrucao.modulo },
    };
  }

  return {
    elemento: <EmConstrucaoPage titulo="Página não encontrada" tela="—" />,
  };
}

function RotasPainel() {
  const { pathname } = useRota();
  useLinksInternos('/painel');

  const caminho = pathname.replace(/\/+$/, '');

  // T-13 — Autenticação da equipe (sem sessão)
  const paginaDeAcesso = {
    '/painel/entrar': <LoginPage />,
    '/painel/recuperar-senha': <RecuperarSenhaPage />,
    '/painel/redefinir-senha': <RedefinirSenhaPage />,
  }[caminho];

  if (paginaDeAcesso) {
    return (
      <Carregando>
        <AuthLayout>
          <Carregando>{paginaDeAcesso}</Carregando>
        </AuthLayout>
      </Carregando>
    );
  }

  // Painel administrativo — exige sessão
  const { elemento, permissao } = paginaDoPainel(
    caminho.replace(/^\/painel/, ''),
  );
  return (
    <RotaProtegida>
      <Carregando>
        <AdminLayout>
          <RotaProtegida permissao={permissao}>
            <Carregando>{elemento}</Carregando>
          </RotaProtegida>
        </AdminLayout>
      </Carregando>
    </RotaProtegida>
  );
}

export function PainelApp() {
  return (
    <AuthProvider>
      <RotasPainel />
    </AuthProvider>
  );
}
