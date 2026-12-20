import type { NomeIcone } from '../../components/Icon/Icon';
import type { ModuloSistema } from '../../types';

export interface ItemMenuPainel {
  para: string;
  rotulo: string;
  icone: NomeIcone;
  /** Módulo exigido; o item só aparece para quem pode visualizar o módulo. */
  modulo?: ModuloSistema;
  /** Marca como ativo só quando o caminho é exatamente igual. */
  exato?: boolean;
}

/** Itens do menu lateral, na ordem dos módulos da especificação (M2–M10). */
export const MENU_PAINEL: ItemMenuPainel[] = [
  { para: '/painel', rotulo: 'Início', icone: 'inicio', exato: true },
  {
    para: '/painel/conteudos',
    rotulo: 'Conteúdos',
    icone: 'livro',
    modulo: 'conteudos',
  },
  {
    para: '/painel/campanhas',
    rotulo: 'Campanhas',
    icone: 'megafone',
    modulo: 'campanhas',
  },
  {
    para: '/painel/agenda',
    rotulo: 'Agenda',
    icone: 'agenda',
    modulo: 'agenda',
  },
  {
    para: '/painel/diretorio',
    rotulo: 'Diretório de unidades',
    icone: 'predio',
    modulo: 'diretorio',
  },
  {
    para: '/painel/pedidos',
    rotulo: 'Pedidos de agendamento',
    icone: 'prancheta',
    modulo: 'pedidos',
  },
  {
    para: '/painel/mensagens',
    rotulo: 'Mensagens',
    icone: 'caixa',
    modulo: 'mensagens',
  },
  {
    para: '/painel/relatorios',
    rotulo: 'Relatórios',
    icone: 'grafico',
    modulo: 'relatorios',
  },
  {
    para: '/painel/usuarios',
    rotulo: 'Usuários e perfis',
    icone: 'pessoas',
    modulo: 'usuarios',
  },
  {
    para: '/painel/auditoria',
    rotulo: 'Auditoria',
    icone: 'escudo',
    modulo: 'auditoria',
  },
  {
    para: '/painel/configuracoes',
    rotulo: 'Configurações',
    icone: 'engrenagem',
    modulo: 'configuracoes',
  },
];
