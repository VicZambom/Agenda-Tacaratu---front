/**
 * Tipos de acessibilidade visual da interface (tamanho da letra, contraste e
 * modos de cores para quem confunde cores).
 */

/** Percentuais aplicados ao <html> para escalar tudo que usa unidades relativas (rem). */
export type EscalaFonte =
  '90' | '100' | '112.5' | '125' | '137.5' | '150' | '175' | '200';

/** Modos de contraste disponíveis na interface. */
export type ModoContraste = 'padrao' | 'alto-claro' | 'alto-escuro';

/**
 * Paletas seguras para quem confunde cores (sem uso de CSS filter).
 * - vermelho-verde: atende protanopia e deuteranopia
 * - azul-amarelo: atende tritanopia
 * - cinza: tons de cinza e preto com alto contraste
 */
export type ModoDaltonismo =
  'padrao' | 'vermelho-verde' | 'azul-amarelo' | 'cinza';

/** Estado completo salvo nas preferências locais da pessoa usuária. */
export interface ConfiguracaoAcessibilidade {
  escalaFonte: EscalaFonte;
  contraste: ModoContraste;
  daltonismo: ModoDaltonismo;
}

/** Retorno do hook useAccessibility com estado atual, feedback e ações. */
export interface ControlesAcessibilidade {
  configuracao: ConfiguracaoAcessibilidade;
  mensagemStatus: string;
  rotuloFonteAtual: string;
  podeDiminuirFonte: boolean;
  podeAumentarFonte: boolean;
  diminuirFonte: () => void;
  aumentarFonte: () => void;
  resetarFonte: () => void;
  setContraste: (modo: ModoContraste) => void;
  setDaltonismo: (modo: ModoDaltonismo) => void;
  restaurarPadrao: () => void;
}
