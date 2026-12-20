import { ROTULOS_SITUACAO_ACESSO } from '../../constants/permissoes';
import type { SituacaoAcesso } from '../../types';
import type { NomeIcone } from '../Icon/Icon';
import { Badge, type BadgeProps, type TomBadge } from './Badge';

const VISUAL: Record<
  SituacaoAcesso,
  { tom: TomBadge; icone: NomeIcone; estilo: BadgeProps['estilo'] }
> = {
  ativo: { tom: 'sucesso', icone: 'circulo-verificado', estilo: 'solido' },
  pendente: { tom: 'info', icone: 'email', estilo: 'tracejado' },
  bloqueado: { tom: 'aviso', icone: 'cadeado', estilo: 'solido' },
  inativo: { tom: 'neutro', icone: 'proibido', estilo: 'contorno' },
};

/** Situação do acesso de um usuário do painel (T-21). */
export function SituacaoAcessoBadge({
  situacao,
}: {
  situacao: SituacaoAcesso;
}) {
  const visual = VISUAL[situacao];
  return (
    <Badge tom={visual.tom} icone={visual.icone} estilo={visual.estilo}>
      {ROTULOS_SITUACAO_ACESSO[situacao].rotulo}
    </Badge>
  );
}
