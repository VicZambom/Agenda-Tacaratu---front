import type { NomeIcone } from '../components/Icon/Icon';
import type { TipoCanal } from '../types/canais';

/** Rótulos e ícones dos canais oficiais de atendimento (RF-086). */
export const CANAIS: Record<
  TipoCanal,
  { rotulo: string; icone: NomeIcone; exemplo: string }
> = {
  telefone: {
    rotulo: 'Telefone',
    icone: 'telefone',
    exemplo: '(87) 0000-0000',
  },
  whatsapp: {
    rotulo: 'WhatsApp',
    icone: 'mensagem',
    exemplo: '(87) 90000-0000',
  },
  presencial: {
    rotulo: 'Atendimento presencial',
    icone: 'local',
    exemplo: 'Procure a recepção da unidade',
  },
  'rede-social': {
    rotulo: 'Rede social',
    icone: 'externo',
    exemplo: 'https://…',
  },
  portal: {
    rotulo: 'Portal da Prefeitura',
    icone: 'externo',
    exemplo: 'https://…',
  },
  email: {
    rotulo: 'E-mail',
    icone: 'email',
    exemplo: 'nome@exemplo.gov.br',
  },
};

export const ORDEM_CANAIS = Object.keys(CANAIS) as TipoCanal[];
