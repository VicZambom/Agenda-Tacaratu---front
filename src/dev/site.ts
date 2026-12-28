import { lerConfiguracaoSalva } from '../services/configuracoesService';
import { lerDiretorioSalvo } from '../services/diretorioService';
import type { LeituraDiretorio } from '../types/diretorio';

/**
 * Dados do site público em desenvolvimento: o que a equipe salvou no painel
 * (configurações T-24 e diretório T-20). Na produção, virão da API
 * (GET /configuracoes/institucional e GET /unidades).
 */
const diretorio: LeituraDiretorio = {
  estado: 'pronto',
  unidades: lerDiretorioSalvo().sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR'),
  ),
};

export const dados = {
  institucional: lerConfiguracaoSalva(),
  diretorio,
};
