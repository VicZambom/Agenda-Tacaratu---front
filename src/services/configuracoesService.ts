import { INSTITUCIONAL_PADRAO } from '../constants/institucional';
import type {
  ConfiguracaoInstitucional,
  DadosConfiguracao,
} from '../types/institucional';
import { erroDoCanal, telefoneValido, urlSegura } from '../utils/canais';
import { emailValido } from '../utils/texto';
import { ErroServico } from './erros';
import { simularLatencia } from './mock/latencia';

/**
 * Configurações institucionais (T-24 / RF-075 / RF-084 / RF-040).
 *
 * Endpoints sugeridos para a API real:
 *   GET /api/configuracoes/institucional       (público: site e rodapé)
 *   PUT /api/configuracoes/institucional       (permissão configuracoes:gerenciar)
 *   POST /api/configuracoes/institucional/restaurar
 * O servidor registra quem alterou e quando (auditoria — RF-064).
 *
 * Enquanto a API não existe, os dados ficam no localStorage do navegador.
 * Aqui só há informação pública (nada de senha, token ou dado pessoal).
 */

const CHAVE = 'agenda-tacaratu:mock-configuracoes:v1';

export type ErrosConfiguracao = Record<string, string>;

function copiar<T>(valor: T): T {
  return JSON.parse(JSON.stringify(valor)) as T;
}

/** Lê a configuração salva; se não houver ou estiver corrompida, usa a padrão. */
export function lerConfiguracaoSalva(): ConfiguracaoInstitucional {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return copiar(INSTITUCIONAL_PADRAO);
    const salvo = JSON.parse(bruto) as Partial<ConfiguracaoInstitucional>;
    if (
      !salvo.orgao ||
      !salvo.textos ||
      !Array.isArray(salvo.contatos) ||
      !Array.isArray(salvo.links) ||
      !Array.isArray(salvo.ordemInicio)
    ) {
      return copiar(INSTITUCIONAL_PADRAO);
    }
    return { ...copiar(INSTITUCIONAL_PADRAO), ...salvo };
  } catch {
    return copiar(INSTITUCIONAL_PADRAO);
  }
}

/**
 * Regras de validação usadas pela tela e pelo serviço. As chaves do
 * resultado são os ids dos campos, para o resumo de erros levar ao campo.
 */
export function validarConfiguracao(
  dados: DadosConfiguracao,
): ErrosConfiguracao {
  const erros: ErrosConfiguracao = {};
  const { orgao, textos } = dados;
  const hora = /^([01]\d|2[0-3]):[0-5]\d$/;

  if (orgao.nome.trim().length < 3)
    erros['cfg-nome'] = 'Digite o nome do órgão.';
  if (orgao.endereco.trim().length < 5)
    erros['cfg-endereco'] = 'Digite o endereço completo.';
  if (!telefoneValido(orgao.telefone))
    erros['cfg-telefone'] = 'Digite o telefone com DDD, como (87) 0000-0000.';
  if (!emailValido(orgao.email))
    erros['cfg-email'] = 'Digite um e-mail válido, como nome@exemplo.gov.br.';
  if (!hora.test(orgao.inicioAtendimento))
    erros['cfg-inicio'] = 'Digite a hora de abertura, como 07:30.';
  if (!hora.test(orgao.fimAtendimento))
    erros['cfg-fim'] = 'Digite a hora de fechamento, como 13:30.';
  else if (
    hora.test(orgao.inicioAtendimento) &&
    orgao.fimAtendimento <= orgao.inicioAtendimento
  )
    erros['cfg-fim'] = 'O fechamento precisa ser depois da abertura.';
  if (!orgao.diasAtendimento.trim())
    erros['cfg-dias'] = 'Informe os dias de atendimento.';
  if (!textos.apresentacao.trim())
    erros['cfg-apresentacao'] = 'Escreva a frase de apresentação.';
  if (!textos.avisoEducativo.trim())
    erros['cfg-aviso'] = 'O aviso educativo é obrigatório (RF-089).';

  for (const contato of dados.contatos) {
    if (!contato.rotulo.trim())
      erros[`contato-${contato.id}-rotulo`] = 'Dê um nome a este contato.';
    const erroValor = erroDoCanal(contato.tipo, contato.valor);
    if (erroValor) erros[`contato-${contato.id}-valor`] = erroValor;
  }
  if (!dados.contatos.some((c) => c.finalidade === 'ouvidoria'))
    erros['cfg-contatos'] = 'Mantenha ao menos um canal de ouvidoria (RF-040).';

  for (const link of dados.links) {
    if (!link.rotulo.trim())
      erros[`link-${link.id}-rotulo`] = 'Dê um nome a este link.';
    if (!urlSegura(link.url))
      erros[`link-${link.id}-url`] =
        'Digite o endereço completo, começando com https://.';
  }
  return erros;
}

function limpar(dados: DadosConfiguracao): DadosConfiguracao {
  return {
    orgao: {
      ...dados.orgao,
      nome: dados.orgao.nome.trim(),
      endereco: dados.orgao.endereco.trim(),
      telefone: dados.orgao.telefone.trim(),
      email: dados.orgao.email.trim(),
      diasAtendimento: dados.orgao.diasAtendimento.trim(),
    },
    textos: {
      apresentacao: dados.textos.apresentacao.trim(),
      avisoEducativo: dados.textos.avisoEducativo.trim(),
    },
    contatos: dados.contatos.map((c) => ({
      ...c,
      rotulo: c.rotulo.trim(),
      valor: c.valor.trim(),
    })),
    links: dados.links.map((l) => ({
      ...l,
      rotulo: l.rotulo.trim(),
      url: l.url.trim(),
    })),
    ordemInicio: [...new Set(dados.ordemInicio)],
  };
}

export async function obterConfiguracao(): Promise<ConfiguracaoInstitucional> {
  await simularLatencia(250);
  return lerConfiguracaoSalva();
}

export async function salvarConfiguracao(
  dados: DadosConfiguracao,
  responsavel: string,
): Promise<ConfiguracaoInstitucional> {
  await simularLatencia();
  const erros = validarConfiguracao(dados);
  if (Object.keys(erros).length > 0) {
    throw new ErroServico('dados-invalidos', 'Revise os campos destacados.', {
      erros,
    });
  }
  const salva: ConfiguracaoInstitucional = {
    ...limpar(dados),
    atualizadoEm: new Date().toISOString(),
    atualizadoPor: responsavel,
  };
  localStorage.setItem(CHAVE, JSON.stringify(salva));
  return salva;
}

/** Volta aos dados de implantação (RF-084), registrando quem restaurou. */
export async function restaurarConfiguracaoPadrao(
  responsavel: string,
): Promise<ConfiguracaoInstitucional> {
  return salvarConfiguracao(copiar(INSTITUCIONAL_PADRAO), responsavel);
}
