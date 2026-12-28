import { unidades } from '../../dev/unidades';
import { hoje, somarDias } from '../../pages/Agenda/consulta';
import type { UnidadeDiretorio } from '../../types/diretorio';

/**
 * Diretório de exemplo, montado a partir das mesmas unidades da Agenda
 * pública (src/dev/unidades.ts). Endereços e telefones são fictícios.
 */
const COMPLEMENTOS: Record<
  string,
  Omit<
    UnidadeDiretorio,
    'id' | 'nome' | 'endereco' | 'bairro' | 'localidade' | 'telefone'
  >
> = {
  u1: {
    horarioFuncionamento: 'Segunda a sexta, das 7h às 17h',
    servicos: ['Vacinação', 'Consulta médica', 'Atendimento odontológico'],
    pontoReferencia: 'Ao lado da praça das Orquídeas',
    rotaDescritiva:
      'Saindo da praça central, siga pela rua principal por duas quadras e vire à direita na Rua das Orquídeas. A unidade fica na segunda casa à esquerda, com portão azul.',
    canais: [
      {
        id: 'u1-c1',
        tipo: 'presencial',
        valor: 'Procure a recepção da unidade.',
        validadoSMS: true,
      },
    ],
    avisos: [],
    atualizadoEm: '2026-12-01T10:00:00-03:00',
    responsavel: 'Equipe da Secretaria de Saúde',
  },
  u2: {
    horarioFuncionamento: 'Segunda a quinta, das 7h às 13h',
    servicos: ['Vacinação', 'Consulta de enfermagem'],
    pontoReferencia: 'Em frente à escola da comunidade',
    rotaDescritiva:
      'Pela Estrada dos Ipês, siga 2 km depois da ponte. O posto fica no lado direito, em frente à escola da comunidade.',
    canais: [
      {
        id: 'u2-c1',
        tipo: 'presencial',
        valor: 'Procure a equipe na recepção do posto.',
        validadoSMS: true,
      },
    ],
    avisos: [],
    atualizadoEm: '2026-11-20T09:30:00-03:00',
    responsavel: 'Equipe da Secretaria de Saúde',
  },
  u3: {
    horarioFuncionamento: 'Segunda a sexta, das 7h às 16h',
    servicos: ['Clínica geral', 'Atendimento odontológico'],
    pontoReferencia: 'Perto da quadra de esportes do Vale Verde',
    rotaDescritiva:
      'Entre na Travessa do Bosque pela avenida principal. O centro de saúde é o prédio branco depois da quadra de esportes.',
    canais: [],
    avisos: [],
    atualizadoEm: '2026-11-28T14:00:00-03:00',
    responsavel: 'Equipe da Secretaria de Saúde',
  },
};

export function diretorioInicial(): UnidadeDiretorio[] {
  const dia = hoje();
  return unidades.map((u) => {
    const complemento = COMPLEMENTOS[u.id] ?? COMPLEMENTOS.u3;
    const avisos =
      u.id === 'u3'
        ? [
            {
              id: 'u3-a1',
              tipo: 'servico-indisponivel' as const,
              descricao:
                'Atendimento odontológico suspenso para manutenção do equipamento.',
              inicio: dia,
              fim: somarDias(dia, 5),
            },
          ]
        : complemento.avisos;
    return {
      ...complemento,
      id: u.id,
      nome: u.nome,
      endereco: u.endereco,
      bairro: u.bairro ?? '',
      localidade: u.localidade,
      telefone: u.telefone ?? '',
      avisos,
    };
  });
}
