import logoClara from '../../assets/brand/logo-clara.svg';
import logoEscura from '../../assets/brand/logo-escura.svg';
import styles from './BrandLogo.module.css';

/**
 * Propriedades da logo oficial da Agenda Tacaratu.
 * - variant: define a altura equilibrada para cada região da tela.
 * - surface: 'auto' troca automaticamente para a logo clara no modo alto-escuro;
 *   'light' força logo escura (fundos claros) e 'dark' força logo clara (fundos escuros).
 * - alt: texto alternativo; passe "" quando a logo estiver dentro de um link que
 *   já possui aria-label, evitando leitura duplicada em leitores de tela.
 */
export interface BrandLogoProps {
  variant?: 'header' | 'footer' | 'compact';
  surface?: 'auto' | 'light' | 'dark';
  alt?: string;
}

/**
 * Renderiza a logo oficial mantendo proporção sem distorção.
 * A troca entre versão escura e clara acontece via CSS (display: block/none),
 * sem JavaScript extra e sem piscar ao alternar o contraste.
 */
export function BrandLogo({
  variant = 'header',
  surface = 'auto',
  alt = 'Agenda Tacaratu',
}: BrandLogoProps) {
  const variantClass =
    variant === 'footer'
      ? styles.footer
      : variant === 'compact'
        ? styles.compact
        : styles.header;

  const surfaceClass =
    surface === 'dark'
      ? styles.surfaceDark
      : surface === 'light'
        ? styles.surfaceLight
        : styles.surfaceAuto;

  return (
    <span className={`${styles.wrapper} ${variantClass} ${surfaceClass}`}>
      <img
        src={logoEscura}
        alt={alt}
        width={202}
        height={56}
        decoding="async"
        draggable={false}
        className={`${styles.image} ${styles.logoDark}`}
      />
      <img
        src={logoClara}
        alt={alt}
        width={202}
        height={56}
        decoding="async"
        draggable={false}
        className={`${styles.image} ${styles.logoLight}`}
      />
    </span>
  );
}
