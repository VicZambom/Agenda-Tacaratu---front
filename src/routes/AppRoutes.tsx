import { lazy, Suspense, type ReactNode } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Skeleton } from '../components/Skeleton/Skeleton';
import { PublicLayout } from '../layouts/PublicLayout/PublicLayout';
import { AgendaPage } from '../pages/Agenda/AgendaPage';
import { ServicoDetalhePage } from '../pages/Agenda/ServicoDetalhePage';
import { NaoEncontradaPage } from '../pages/Erros/NaoEncontradaPage';
import { Home } from '../pages/Home/Home';
import type { AcaoPermissao, ModuloSistema } from '../types';
import { RotaProtegida } from './RotaProtegida';

/*
 * O painel e as telas de acesso são carregados sob demanda (code splitting):
 * quem só consulta a agenda no celular não baixa o código administrativo,
 * o que ajuda em conexões lentas (RNF-DES / RES-08).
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

/** Atalho para rotas do painel que exigem permissão em um módulo. */
function comPermissao(
  modulo: ModuloSistema,
  elemento: ReactNode,
  acao: AcaoPermissao = 'visualizar',
) {
  return (
    <RotaProtegida permissao={{ modulo, acao }}>
      <Carregando>{elemento}</Carregando>
    </RotaProtegida>
  );
}

/** Módulos do painel que ainda serão construídos (telas da seção 7). */
const MODULOS_EM_CONSTRUCAO: {
  caminho: string;
  modulo: ModuloSistema;
  titulo: string;
  tela: string;
}[] = [
  {
    caminho: 'conteudos',
    modulo: 'conteudos',
    titulo: 'Conteúdos',
    tela: 'T-15',
  },
  {
    caminho: 'campanhas',
    modulo: 'campanhas',
    titulo: 'Campanhas',
    tela: 'T-18',
  },
  {
    caminho: 'agenda',
    modulo: 'agenda',
    titulo: 'Gestão da agenda',
    tela: 'T-19',
  },
  {
    caminho: 'diretorio',
    modulo: 'diretorio',
    titulo: 'Diretório de unidades',
    tela: 'T-20',
  },
  {
    caminho: 'pedidos',
    modulo: 'pedidos',
    titulo: 'Pedidos de agendamento',
    tela: 'T-26',
  },
  {
    caminho: 'mensagens',
    modulo: 'mensagens',
    titulo: 'Caixa de mensagens',
    tela: 'T-22',
  },
  {
    caminho: 'relatorios',
    modulo: 'relatorios',
    titulo: 'Painel de indicadores',
    tela: 'T-14',
  },
  {
    caminho: 'auditoria',
    modulo: 'auditoria',
    titulo: 'Auditoria',
    tela: 'T-23',
  },
  {
    caminho: 'configuracoes',
    modulo: 'configuracoes',
    titulo: 'Configurações',
    tela: 'T-24',
  },
];

export function AppRoutes() {
  return (
    <Routes>
      {/* Área pública — sem login (RF-002) */}
      <Route path="/" element={<Home />} />
      <Route element={<PublicLayout />}>
        <Route path="agenda" element={<AgendaPage />} />
        <Route path="agenda/:id" element={<ServicoDetalhePage />} />
        <Route path="*" element={<NaoEncontradaPage />} />
      </Route>

      {/* T-13 — Autenticação da equipe */}
      <Route
        element={
          <Carregando>
            <AuthLayout />
          </Carregando>
        }
      >
        <Route
          path="painel/entrar"
          element={
            <Carregando>
              <LoginPage />
            </Carregando>
          }
        />
        <Route
          path="painel/recuperar-senha"
          element={
            <Carregando>
              <RecuperarSenhaPage />
            </Carregando>
          }
        />
        <Route
          path="painel/redefinir-senha"
          element={
            <Carregando>
              <RedefinirSenhaPage />
            </Carregando>
          }
        />
      </Route>

      {/* Painel administrativo — exige sessão */}
      <Route
        path="painel"
        element={
          <RotaProtegida>
            <Carregando>
              <AdminLayout />
            </Carregando>
          </RotaProtegida>
        }
      >
        <Route
          index
          element={
            <Carregando>
              <InicioPainelPage />
            </Carregando>
          }
        />
        <Route
          path="alterar-senha"
          element={
            <Carregando>
              <AlterarSenhaPage />
            </Carregando>
          }
        />

        {/* T-21 — Usuários e perfis (RF-003 / RF-063) */}
        <Route
          path="usuarios"
          element={comPermissao('usuarios', <UsuariosPage />)}
        />
        <Route
          path="usuarios/perfis"
          element={comPermissao('usuarios', <PerfisPage />)}
        />
        <Route
          path="usuarios/novo"
          element={comPermissao('usuarios', <UsuarioFormPage />, 'gerenciar')}
        />
        <Route
          path="usuarios/:id"
          element={comPermissao('usuarios', <UsuarioFormPage />)}
        />

        {MODULOS_EM_CONSTRUCAO.map((m) => (
          <Route
            key={m.caminho}
            path={m.caminho}
            element={comPermissao(
              m.modulo,
              <EmConstrucaoPage titulo={m.titulo} tela={m.tela} />,
            )}
          />
        ))}

        <Route
          path="*"
          element={
            <Carregando>
              <EmConstrucaoPage titulo="Página não encontrada" tela="—" />
            </Carregando>
          }
        />
      </Route>
    </Routes>
  );
}
