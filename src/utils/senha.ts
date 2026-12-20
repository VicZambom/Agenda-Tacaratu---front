/**
 * Política de senha forte do painel (RNF-SEG-10).
 * O front valida para orientar a pessoa enquanto digita; o servidor deve
 * repetir a mesma validação e guardar a senha com hash e sal (RNF-SEG-02).
 */

export interface RegraSenha {
  id: string;
  /** Texto exibido na lista de requisitos, em linguagem simples (RNF-UX-01). */
  descricao: string;
  valida: (senha: string, contexto: ContextoSenha) => boolean;
}

export interface ContextoSenha {
  email?: string;
  nome?: string;
}

export const TAMANHO_MINIMO_SENHA = 12;

export const REGRAS_SENHA: RegraSenha[] = [
  {
    id: 'tamanho',
    descricao: `Pelo menos ${TAMANHO_MINIMO_SENHA} caracteres`,
    valida: (senha) => senha.length >= TAMANHO_MINIMO_SENHA,
  },
  {
    id: 'maiuscula-minuscula',
    descricao: 'Letras maiúsculas e minúsculas',
    valida: (senha) => /[a-zà-ú]/.test(senha) && /[A-ZÀ-Ú]/.test(senha),
  },
  {
    id: 'numero',
    descricao: 'Pelo menos um número',
    valida: (senha) => /\d/.test(senha),
  },
  {
    id: 'simbolo',
    descricao: 'Pelo menos um símbolo (ex.: ! @ # $ %)',
    valida: (senha) => /[^A-Za-zÀ-ú0-9\s]/.test(senha),
  },
  {
    id: 'dados-pessoais',
    descricao: 'Não pode conter seu nome nem seu e-mail',
    valida: (senha, { email, nome }) => {
      if (!senha) return false;
      const minuscula = senha.toLowerCase();
      const usuarioEmail = email?.split('@')[0]?.toLowerCase();
      const partesNome = (nome ?? '')
        .toLowerCase()
        .split(/\s+/)
        .filter((parte) => parte.length >= 4);
      if (
        usuarioEmail &&
        usuarioEmail.length >= 4 &&
        minuscula.includes(usuarioEmail)
      ) {
        return false;
      }
      return !partesNome.some((parte) => minuscula.includes(parte));
    },
  },
];

export function avaliarSenha(senha: string, contexto: ContextoSenha = {}) {
  const resultados = REGRAS_SENHA.map((regra) => ({
    ...regra,
    atendida: regra.valida(senha, contexto),
  }));
  const atendidas = resultados.filter((r) => r.atendida).length;
  return {
    resultados,
    valida: atendidas === REGRAS_SENHA.length,
    atendidas,
    total: REGRAS_SENHA.length,
  };
}
