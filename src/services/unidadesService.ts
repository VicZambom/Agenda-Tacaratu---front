import { lerDiretorioSalvo } from './diretorioService';
import { simularLatencia } from './mock/latencia';

/** Dados mínimos da unidade usados na gestão de usuários (lotação). */
export interface UnidadeResumo {
  id: string;
  nome: string;
}

/**
 * Unidades de saúde para o campo "Unidade de lotação" (T-21).
 * Usa o diretório de unidades (T-20): unidade cadastrada lá aparece aqui.
 * Integração futura: GET /unidades.
 */
export async function listarUnidades(): Promise<UnidadeResumo[]> {
  await simularLatencia(200);
  return lerDiretorioSalvo().map(({ id, nome }) => ({ id, nome }));
}
