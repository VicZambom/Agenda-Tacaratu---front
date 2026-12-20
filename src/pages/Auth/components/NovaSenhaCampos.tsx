import { PasswordField } from '../../../components/Form/PasswordField';
import { PasswordRequirements } from '../../../components/PasswordRequirements/PasswordRequirements';
import type { ContextoSenha } from '../../../utils/senha';

export interface NovaSenhaCamposProps {
  novaSenha: string;
  confirmacao: string;
  onNovaSenha: (valor: string) => void;
  onConfirmacao: (valor: string) => void;
  erroNovaSenha?: string;
  erroConfirmacao?: string;
  contexto?: ContextoSenha;
}

/**
 * Par "nova senha + confirmar" com a lista de requisitos ao vivo.
 * Usado em Redefinir senha (link por e-mail) e Alterar senha (logado).
 */
export function NovaSenhaCampos({
  novaSenha,
  confirmacao,
  onNovaSenha,
  onConfirmacao,
  erroNovaSenha,
  erroConfirmacao,
  contexto,
}: NovaSenhaCamposProps) {
  return (
    <>
      <PasswordField
        id="nova-senha"
        label="Nova senha"
        value={novaSenha}
        onChange={onNovaSenha}
        autoComplete="new-password"
        erro={erroNovaSenha}
        ariaDescribedByExtra="requisitos-senha"
      />
      <PasswordRequirements
        id="requisitos-senha"
        senha={novaSenha}
        contexto={contexto}
      />
      <PasswordField
        id="confirmar-senha"
        label="Repita a nova senha"
        value={confirmacao}
        onChange={onConfirmacao}
        autoComplete="new-password"
        erro={erroConfirmacao}
      />
    </>
  );
}
