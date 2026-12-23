import { unidades } from '../dev/unidades';
import { simularLatencia } from './mock/latencia';

/** Dados mínimos da unidade usados na gestão de usuários (lotação). */
export interface UnidadeResumo {
  id: string;
  nome: string;
}

/**
 * Unidades de saúde para o campo "Unidade de lotação" (T-21).
 * Usa a mesma lista de exemplo da Agenda pública (src/dev/unidades.ts).
 * Integração futura: GET /unidades.
 */
export async function listarUnidades(): Promise<UnidadeResumo[]> {
  await simularLatencia(200);
  return unidades.map(({ id, nome }) => ({ id, nome }));
}
