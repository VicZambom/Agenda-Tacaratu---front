import { createContext } from 'react';
import type {
  MotivoSaida,
  ResultadoLogin,
  Sessao,
  UsuarioSessao,
} from '../types';

export interface ValorAuthContext {
  sessao: Sessao | null;
  usuario: UsuarioSessao | null;
  autenticado: boolean;
  entrar: (email: string, senha: string) => Promise<ResultadoLogin>;
  confirmarSegundoFator: (desafioId: string, codigo: string) => Promise<Sessao>;
  sair: (motivo?: MotivoSaida) => Promise<void>;
  /** Atualiza dados da sessão atual (ex.: depois de trocar a senha). */
  atualizarUsuario: (dados: Partial<UsuarioSessao>) => void;
}

export const AuthContext = createContext<ValorAuthContext | null>(null);
