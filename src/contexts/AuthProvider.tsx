import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { CHAVE_SESSAO } from '../constants/seguranca';
import * as authService from '../services/authService';
import type { MotivoSaida, Sessao, UsuarioSessao } from '../types';
import { AuthContext, type ValorAuthContext } from './AuthContext';

/**
 * A sessão fica no sessionStorage: some ao fechar o navegador, o que é mais
 * seguro em celulares compartilhados (Tabela 6 — agentes comunitários).
 * Guardamos apenas dados de exibição; nenhuma senha ou token.
 */
function lerSessaoSalva(): Sessao | null {
  try {
    const salvo = window.sessionStorage.getItem(CHAVE_SESSAO);
    return salvo ? (JSON.parse(salvo) as Sessao) : null;
  } catch {
    return null;
  }
}

function salvarSessao(sessao: Sessao | null) {
  if (sessao) {
    window.sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  } else {
    window.sessionStorage.removeItem(CHAVE_SESSAO);
  }
}

export interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [sessao, setSessao] = useState<Sessao | null>(lerSessaoSalva);
  const navigate = useNavigate();

  const iniciarSessao = useCallback((nova: Sessao) => {
    salvarSessao(nova);
    setSessao(nova);
  }, []);

  const entrar = useCallback<ValorAuthContext['entrar']>(
    async (email, senha) => {
      const resultado = await authService.entrar(email, senha);
      if (resultado.tipo === 'sucesso') iniciarSessao(resultado.sessao);
      return resultado;
    },
    [iniciarSessao],
  );

  const confirmarSegundoFator = useCallback<
    ValorAuthContext['confirmarSegundoFator']
  >(
    async (desafioId, codigo) => {
      const nova = await authService.confirmarSegundoFator(desafioId, codigo);
      iniciarSessao(nova);
      return nova;
    },
    [iniciarSessao],
  );

  const sair = useCallback(
    async (motivo: MotivoSaida = 'saiu') => {
      const atual = lerSessaoSalva();
      salvarSessao(null);
      setSessao(null);
      navigate(`/painel/entrar?motivo=${motivo}`, { replace: true });
      if (atual) {
        // Avisar o servidor não pode impedir a saída local.
        await authService.sair(atual).catch(() => undefined);
      }
    },
    [navigate],
  );

  const atualizarUsuario = useCallback((dados: Partial<UsuarioSessao>) => {
    setSessao((anterior) => {
      if (!anterior) return anterior;
      const nova = { ...anterior, usuario: { ...anterior.usuario, ...dados } };
      salvarSessao(nova);
      return nova;
    });
  }, []);

  const valor = useMemo<ValorAuthContext>(
    () => ({
      sessao,
      usuario: sessao?.usuario ?? null,
      autenticado: sessao !== null,
      entrar,
      confirmarSegundoFator,
      sair,
      atualizarUsuario,
    }),
    [sessao, entrar, confirmarSegundoFator, sair, atualizarUsuario],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
