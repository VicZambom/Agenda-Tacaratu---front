import type { ReactNode } from 'react';
import { temPermissao } from '../constants/permissoes';
import { useAuth } from '../hooks/useAuth';
import { AcessoNegadoPage } from '../pages/Erros/AcessoNegadoPage';
import type { AcaoPermissao, ModuloSistema } from '../types';
import { useRota } from './navegacao';
import { Redirecionar } from './Redirecionar';

export interface RotaProtegidaProps {
  children: ReactNode;
  /** Permissão exigida para ver a rota (RF-063). */
  permissao?: { modulo: ModuloSistema; acao?: AcaoPermissao };
}

/**
 * Protege rotas do painel:
 * 1. Sem sessão → vai para o login e depois volta para onde estava.
 * 2. Senha provisória → obriga a trocar a senha antes de continuar.
 * 3. Sem permissão no módulo → mostra "Acesso negado".
 *
 * Lembrete: esconder telas no front é conforto de uso. A API deve recusar
 * toda requisição sem permissão (RNF-SEG-04).
 */
export function RotaProtegida({ children, permissao }: RotaProtegidaProps) {
  const { usuario } = useAuth();
  const location = useRota();

  if (!usuario) {
    return (
      <Redirecionar
        para="/painel/entrar"
        estado={{ de: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (
    usuario.exigeTrocaSenha &&
    location.pathname !== '/painel/alterar-senha'
  ) {
    return <Redirecionar para="/painel/alterar-senha" />;
  }

  if (
    permissao &&
    !temPermissao(usuario.permissoes, permissao.modulo, permissao.acao)
  ) {
    return <AcessoNegadoPage />;
  }

  return children;
}
