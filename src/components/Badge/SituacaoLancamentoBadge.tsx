import { ROTULOS_SITUACAO } from '../../constants/agenda';
import type { SituacaoLancamento } from '../../types';
import type { NomeIcone } from '../Icon/Icon';
import { Badge, type BadgeProps, type TomBadge } from './Badge';

const VISUAL: Record<
  SituacaoLancamento,
  { tom: TomBadge; icone: NomeIcone; estilo: BadgeProps['estilo'] }
> = {
  'vagas-disponiveis': {
    tom: 'sucesso',
    icone: 'circulo-verificado',
    estilo: 'solido',
  },
  esgotado: { tom: 'aviso', icone: 'ampulheta', estilo: 'solido' },
  cancelado: { tom: 'erro', icone: 'proibido', estilo: 'contorno' },
  encerrado: { tom: 'neutro', icone: 'relogio', estilo: 'tracejado' },
};

export interface SituacaoLancamentoBadgeProps {
  situacao: SituacaoLancamento;
  /** Mostra a quantidade de vagas junto ao status disponível. */
  vagasDisponiveis?: number;
}

/** Situação do lançamento da agenda (RF-014). */
export function SituacaoLancamentoBadge({
  situacao,
  vagasDisponiveis,
}: SituacaoLancamentoBadgeProps) {
  const visual = VISUAL[situacao];
  const texto =
    situacao === 'vagas-disponiveis' && vagasDisponiveis !== undefined
      ? vagasDisponiveis === 1
        ? '1 vaga disponível'
        : `${vagasDisponiveis} vagas disponíveis`
      : ROTULOS_SITUACAO[situacao].rotulo;

  return (
    <Badge tom={visual.tom} icone={visual.icone} estilo={visual.estilo}>
      {texto}
    </Badge>
  );
}
