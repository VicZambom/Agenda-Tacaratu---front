import type { NomeIcone } from '../components/Icon/Icon';
import type { TipoAviso } from '../types/diretorio';

/** Rótulos dos avisos por unidade (RF-039). Ícone + texto, nunca só cor. */
export const TIPOS_AVISO: Record<
  TipoAviso,
  { rotulo: string; icone: NomeIcone }
> = {
  'servico-indisponivel': { rotulo: 'Serviço indisponível', icone: 'proibido' },
  'horario-alterado': { rotulo: 'Horário alterado', icone: 'relogio' },
  'ponto-facultativo': { rotulo: 'Ponto facultativo', icone: 'agenda' },
};

export const ORDEM_TIPOS_AVISO = Object.keys(TIPOS_AVISO) as TipoAviso[];
