import type { UnidadeSaude } from '../types';

/**
 * DADOS FICTÍCIOS DE EXEMPLO — SUBSTITUIR PELA INTEGRAÇÃO COM A API.
 *
 * Esta lista serve apenas para visualizar a tela inicial e testar componentes
 * enquanto o back-end ainda não está conectado.
 * Não contém endereços, telefones ou nomes reais de profissionais.
 */
export const unidadesSaudeMock: UnidadeSaude[] = [
  {
    id: 'ubs-exemplo-1',
    nome: 'UBS Exemplo — Sede',
    localidade: 'Área urbana (dado fictício)',
    endereco: 'Endereço fictício — substituir por dados reais',
    horarios: [
      {
        id: 'hor-101',
        data: 'Segunda-feira (exemplo)',
        hora: '08:00',
        especialidade: 'Clínica Geral',
        disponivel: true,
      },
      {
        id: 'hor-102',
        data: 'Segunda-feira (exemplo)',
        hora: '09:30',
        especialidade: 'Enfermagem',
        disponivel: true,
      },
    ],
  },
  {
    id: 'ubs-exemplo-2',
    nome: 'UBS Exemplo — Distrito',
    localidade: 'Distrito (dado fictício)',
    endereco: 'Endereço fictício — substituir por dados reais',
    horarios: [
      {
        id: 'hor-201',
        data: 'Terça-feira (exemplo)',
        hora: '10:00',
        especialidade: 'Clínica Geral',
        disponivel: true,
      },
      {
        id: 'hor-202',
        data: 'Terça-feira (exemplo)',
        hora: '14:00',
        especialidade: 'Odontologia',
        disponivel: false,
      },
    ],
  },
  {
    id: 'ubs-exemplo-3',
    nome: 'UBS Exemplo — Zona Rural',
    localidade: 'Comunidade rural (dado fictício)',
    endereco: 'Endereço fictício — substituir por dados reais',
    horarios: [
      {
        id: 'hor-301',
        data: 'Quarta-feira (exemplo)',
        hora: '08:30',
        especialidade: 'Atendimento Preventivo',
        disponivel: false,
      },
    ],
  },
];
