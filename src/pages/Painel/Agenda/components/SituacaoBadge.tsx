import { Badge } from '../../../../components/Badge/Badge';
import { SITUACOES } from '../../../../constants/agendaAdmin';
import type { SituacaoLancamento } from '../../../../types/agendaAdmin';

/** Situação das vagas (RF-014) com texto, ícone e estilo de borda. */
export function SituacaoBadge({ situacao }: { situacao: SituacaoLancamento }) {
  const def = SITUACOES[situacao];
  return (
    <Badge tom={def.tom} icone={def.icone} estilo={def.estilo}>
      {def.rotulo}
    </Badge>
  );
}
