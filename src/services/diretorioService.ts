import type {
  DadosUnidadeDiretorio,
  UnidadeDiretorio,
} from '../types/diretorio';
import { erroDoCanal, telefoneValido } from '../utils/canais';
import { ErroServico } from './erros';
import { diretorioInicial } from './mock/diretorioMock';
import { gerarId, simularLatencia } from './mock/latencia';

/**
 * Diretório de unidades de saúde (T-08 público e T-20 no painel —
 * RF-035 a RF-039 / RF-086).
 *
 * Endpoints sugeridos para a API real:
 *   GET  /api/unidades                (público)
 *   GET  /api/unidades/:id
 *   POST /api/unidades                (permissão diretorio:editar)
 *   PUT  /api/unidades/:id            (permissão diretorio:editar)
 * O servidor grava a data e o responsável de cada alteração (RF-038).
 *
 * Enquanto a API não existe, os dados ficam no localStorage do navegador.
 * São só informações públicas das unidades (nada de dado pessoal).
 */

const CHAVE = 'agenda-tacaratu:mock-diretorio:v1';

export type ErrosUnidade = Record<string, string>;

/** Lê o diretório salvo; se não houver ou estiver corrompido, usa o inicial. */
export function lerDiretorioSalvo(): UnidadeDiretorio[] {
  try {
    const bruto = localStorage.getItem(CHAVE);
    const salvo: unknown = bruto ? JSON.parse(bruto) : null;
    if (
      Array.isArray(salvo) &&
      salvo.every(
        (u: Partial<UnidadeDiretorio>) =>
          typeof u.id === 'string' &&
          typeof u.nome === 'string' &&
          Array.isArray(u.servicos) &&
          Array.isArray(u.canais) &&
          Array.isArray(u.avisos),
      )
    ) {
      return salvo as UnidadeDiretorio[];
    }
  } catch {
    // Dado corrompido: volta ao diretório inicial.
  }
  return diretorioInicial();
}

function gravar(unidades: UnidadeDiretorio[]) {
  localStorage.setItem(CHAVE, JSON.stringify(unidades));
}

/** Regras usadas pela tela e pelo serviço; as chaves são os ids dos campos. */
export function validarUnidade(dados: DadosUnidadeDiretorio): ErrosUnidade {
  const erros: ErrosUnidade = {};
  const data = /^\d{4}-\d{2}-\d{2}$/;

  if (dados.nome.trim().length < 3)
    erros['un-nome'] = 'Digite o nome da unidade.';
  if (dados.endereco.trim().length < 5)
    erros['un-endereco'] = 'Digite o endereço com rua e número.';
  if (!dados.localidade.trim())
    erros['un-localidade'] = 'Informe a localidade (distrito ou povoado).';
  if (!telefoneValido(dados.telefone))
    erros['un-telefone'] = 'Digite o telefone com DDD, como (87) 0000-0000.';
  if (!dados.horarioFuncionamento.trim())
    erros['un-horario'] = 'Informe os dias e o horário de funcionamento.';
  if (dados.servicos.length === 0)
    erros['un-servicos'] = 'Informe ao menos um serviço prestado.';

  for (const canal of dados.canais) {
    const erro = erroDoCanal(canal.tipo, canal.valor);
    if (erro) erros[`canal-${canal.id}-valor`] = erro;
  }
  for (const aviso of dados.avisos) {
    const base = `aviso-${aviso.id}`;
    if (!aviso.descricao.trim())
      erros[`${base}-descricao`] = 'Explique o aviso para o cidadão.';
    if (!data.test(aviso.inicio))
      erros[`${base}-inicio`] = 'Informe a data de início do aviso.';
    if (!data.test(aviso.fim))
      erros[`${base}-fim`] = 'Informe a data de fim do aviso.';
    else if (data.test(aviso.inicio) && aviso.fim < aviso.inicio)
      erros[`${base}-fim`] =
        'A data de fim precisa ser igual ou depois do início.';
  }
  return erros;
}

function limpar(dados: DadosUnidadeDiretorio): DadosUnidadeDiretorio {
  return {
    ...dados,
    nome: dados.nome.trim(),
    endereco: dados.endereco.trim(),
    bairro: dados.bairro.trim(),
    localidade: dados.localidade.trim(),
    telefone: dados.telefone.trim(),
    horarioFuncionamento: dados.horarioFuncionamento.trim(),
    pontoReferencia: dados.pontoReferencia.trim(),
    rotaDescritiva: dados.rotaDescritiva.trim(),
    servicos: [...new Set(dados.servicos.map((s) => s.trim()).filter(Boolean))],
    canais: dados.canais.map((c) => ({ ...c, valor: c.valor.trim() })),
    avisos: dados.avisos.map((a) => ({ ...a, descricao: a.descricao.trim() })),
  };
}

export async function listarUnidadesDiretorio(): Promise<UnidadeDiretorio[]> {
  await simularLatencia(300);
  return lerDiretorioSalvo().sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR'),
  );
}

export async function buscarUnidadeDiretorio(
  id: string,
): Promise<UnidadeDiretorio | null> {
  await simularLatencia(250);
  return lerDiretorioSalvo().find((u) => u.id === id) ?? null;
}

/** Cria (id nulo) ou atualiza a unidade, registrando data e responsável. */
export async function salvarUnidadeDiretorio(
  id: string | null,
  dados: DadosUnidadeDiretorio,
  responsavel: string,
): Promise<UnidadeDiretorio> {
  await simularLatencia();
  const erros = validarUnidade(dados);
  if (Object.keys(erros).length > 0) {
    throw new ErroServico('dados-invalidos', 'Revise os campos destacados.', {
      erros,
    });
  }
  const unidades = lerDiretorioSalvo();
  if (id && !unidades.some((u) => u.id === id)) {
    throw new ErroServico('nao-encontrado', 'Esta unidade não existe mais.');
  }
  const salva: UnidadeDiretorio = {
    ...limpar(dados),
    id: id ?? gerarId('u'),
    atualizadoEm: new Date().toISOString(),
    responsavel,
  };
  gravar(
    id ? unidades.map((u) => (u.id === id ? salva : u)) : [...unidades, salva],
  );
  return salva;
}
