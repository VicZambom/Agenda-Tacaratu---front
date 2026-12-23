import type { CanalOficial } from './canais';

/** Avisos que a unidade pode publicar por um período (RF-039). */
export type TipoAviso =
  'servico-indisponivel' | 'horario-alterado' | 'ponto-facultativo';

export interface AvisoUnidade {
  id: string;
  tipo: TipoAviso;
  descricao: string;
  /** Datas no formato AAAA-MM-DD (vigência do aviso, inclusive). */
  inicio: string;
  fim: string;
}

/** Unidade de saúde do diretório (RF-035 / RF-037 / RF-038 / RF-086). */
export interface UnidadeDiretorio {
  id: string;
  nome: string;
  endereco: string;
  bairro: string;
  localidade: string;
  telefone: string;
  /** Texto livre, ex.: "Segunda a sexta, das 7h às 17h". */
  horarioFuncionamento: string;
  servicos: string[];
  /** RF-037: ajuda a chegar sem depender de serviço externo de mapas. */
  pontoReferencia: string;
  rotaDescritiva: string;
  canais: CanalOficial[];
  avisos: AvisoUnidade[];
  /** RF-038: data da última atualização e responsável pela informação. */
  atualizadoEm: string;
  responsavel: string;
}

export type DadosUnidadeDiretorio = Omit<
  UnidadeDiretorio,
  'id' | 'atualizadoEm' | 'responsavel'
>;

/** Estado da leitura do diretório no site público. */
export type LeituraDiretorio =
  | { estado: 'pronto'; unidades: UnidadeDiretorio[] }
  | { estado: 'carregando' | 'indisponivel' };
