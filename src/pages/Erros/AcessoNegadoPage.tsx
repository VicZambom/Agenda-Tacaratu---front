import { ButtonLink } from '../../components/Button/ButtonLink';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { useTituloPagina } from '../../hooks/useTituloPagina';

/** Exibida quando o perfil não tem permissão para o módulo (RF-063). */
export function AcessoNegadoPage() {
  useTituloPagina('Acesso negado');
  return (
    <div>
      <h1 className="sr-only">Acesso negado</h1>
      <EmptyState
        icone="cadeado"
        titulo="Você não tem acesso a esta área"
        descricao="Seu perfil não inclui esta permissão. Se precisar dela para o seu trabalho, peça à administração da plataforma."
        acao={
          <ButtonLink href="/painel">Ir para o início do painel</ButtonLink>
        }
      />
    </div>
  );
}
