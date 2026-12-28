/**
 * Canais oficiais de atendimento (RF-086). Usados nas configurações
 * institucionais (RF-040 / RF-075) e no cadastro de cada unidade (RF-035).
 */
export type TipoCanal =
  'telefone' | 'whatsapp' | 'presencial' | 'rede-social' | 'portal' | 'email';

export interface CanalOficial {
  id: string;
  tipo: TipoCanal;
  /** Número, endereço, link ou orientação (ex.: "Procure a recepção"). */
  valor: string;
  /** RF-086: a Secretaria confirmou que este canal é oficial. */
  validadoSMS: boolean;
}
