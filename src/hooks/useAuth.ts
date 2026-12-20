import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { temPermissao } from '../constants/permissoes';
import type { AcaoPermissao, ModuloSistema } from '../types';

/** Acesso à sessão do painel. Precisa estar dentro de <AuthProvider>. */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth precisa ser usado dentro de <AuthProvider>.');
  }
  return contexto;
}

/** Atalho para conferir uma permissão do usuário logado. */
export function usePermissao(
  modulo: ModuloSistema,
  acao: AcaoPermissao = 'visualizar',
): boolean {
  const { usuario } = useAuth();
  return temPermissao(usuario?.permissoes, modulo, acao);
}
