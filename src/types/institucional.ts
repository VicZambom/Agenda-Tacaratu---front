import type { CanalOficial } from './canais';

/** Blocos da página inicial que podem mudar de ordem (RF-075). */
export type SecaoInicio = 'campanha' | 'unidades' | 'agendamento';

/** Finalidade do contato institucional (RF-040). */
export type FinalidadeContato = 'atendimento' | 'ouvidoria' | 'denuncia';

export interface ContatoInstitucional extends CanalOficial {
  finalidade: FinalidadeContato;
  /** Nome mostrado ao cidadão, ex.: "Ouvidoria do município". */
  rotulo: string;
}

export interface LinkOficial {
  id: string;
  rotulo: string;
  /** Sempre https:// (endereços oficiais da Prefeitura e das redes). */
  url: string;
}

/** Dados do órgão responsável pela plataforma (RF-084). */
export interface DadosOrgao {
  nome: string;
  endereco: string;
  telefone: string;
  email: string;
  /** "07:30" — formato HH:MM. */
  inicioAtendimento: string;
  fimAtendimento: string;
  diasAtendimento: string;
}

/** Textos institucionais exibidos no site público (RF-075). */
export interface TextosInstitucionais {
  /** Frase de apresentação do rodapé. */
  apresentacao: string;
  /** Aviso de caráter educativo (RF-089). */
  avisoEducativo: string;
}

/**
 * Configuração institucional editável no painel sem alterar o código
 * (RF-075). A instalação já vem com os dados da SMS (RF-084).
 */
export interface ConfiguracaoInstitucional {
  orgao: DadosOrgao;
  textos: TextosInstitucionais;
  contatos: ContatoInstitucional[];
  links: LinkOficial[];
  /** Regra de priorização editorial: ordem dos blocos da página inicial. */
  ordemInicio: SecaoInicio[];
  atualizadoEm?: string;
  /** Nome de quem fez a última alteração (auditoria — RF-064). */
  atualizadoPor?: string;
}

export type DadosConfiguracao = Omit<
  ConfiguracaoInstitucional,
  'atualizadoEm' | 'atualizadoPor'
>;
