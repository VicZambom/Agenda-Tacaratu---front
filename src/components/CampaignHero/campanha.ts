import type { CampanhaMensal } from '../../types/index.ts';
import { dataValida, hoje } from '../../pages/Agenda/consulta.ts';

export type Destaque = CampanhaMensal & { etiqueta: string };
export type CampanhaPublicada = Destaque & {
  responsavel: string;
  revisao: string;
  validade: string;
};

export function vigente(campanha?: CampanhaPublicada) {
  const dia = hoje();
  return campanha &&
    campanha.responsavel.trim() &&
    dataValida(campanha.revisao) &&
    dataValida(campanha.validade) &&
    campanha.revisao <= dia &&
    dia <= campanha.validade
    ? campanha
    : undefined;
}
