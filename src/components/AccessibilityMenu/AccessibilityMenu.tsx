import { useEffect, useRef, useState } from 'react';
import type {
  ControlesAcessibilidade,
  ModoContraste,
  ModoDaltonismo,
} from '../../types';
import { Button } from '../Button/Button';
import styles from './AccessibilityMenu.module.css';

export interface AccessibilityMenuProps {
  controles: ControlesAcessibilidade;
}

const OPCOES_CONTRASTE: {
  id: ModoContraste;
  rotulo: string;
  descricao: string;
}[] = [
  {
    id: 'padrao',
    rotulo: 'Padrão',
    descricao: 'Mantém as cores originais do site.',
  },
  {
    id: 'alto-claro',
    rotulo: 'Alto contraste claro',
    descricao: 'Fundo branco, texto escuro e bordas reforçadas.',
  },
  {
    id: 'alto-escuro',
    rotulo: 'Alto contraste escuro',
    descricao: 'Fundo escuro com texto claro para menos brilho.',
  },
];

const OPCOES_DALTONISMO: {
  id: ModoDaltonismo;
  rotulo: string;
  descricao: string;
}[] = [
  {
    id: 'padrao',
    rotulo: 'Padrão',
    descricao: 'Mantém as cores originais de avisos e destaques.',
  },
  {
    id: 'vermelho-verde',
    rotulo: 'Protanopia e deuteranopia',
    descricao: 'Evita confundir tons de vermelho e verde.',
  },
  {
    id: 'azul-amarelo',
    rotulo: 'Tritanopia',
    descricao: 'Evita confundir tons de azul e amarelo.',
  },
  {
    id: 'cinza',
    rotulo: 'Monocromático',
    descricao: 'Exibe a página apenas em tons de cinza.',
  },
];

/**
 * Painel compacto de acessibilidade no cabeçalho
 * (tamanho do texto, contraste e daltonismo).
 */
export function AccessibilityMenu({ controles }: AccessibilityMenuProps) {
  const [aberto, setAberto] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const botaoToggleRef = useRef<HTMLButtonElement>(null);

  const {
    configuracao,
    mensagemStatus,
    rotuloFonteAtual,
    podeDiminuirFonte,
    podeAumentarFonte,
    diminuirFonte,
    aumentarFonte,
    resetarFonte,
    setContraste,
    setDaltonismo,
    restaurarPadrao,
  } = controles;

  const temAjusteAtivo =
    configuracao.escalaFonte !== '100' ||
    configuracao.contraste !== 'padrao' ||
    configuracao.daltonismo !== 'padrao';

  useEffect(() => {
    if (!aberto) {
      return;
    }

    const handleKeyDown = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        setAberto(false);
        botaoToggleRef.current?.focus();
      }
    };

    const handlePointerDown = (evento: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(evento.target as Node)
      ) {
        setAberto(false);
        const alvo = evento.target;
        const interativo =
          alvo instanceof Element &&
          Boolean(
            alvo.closest(
              'a, button, input, select, textarea, summary, [tabindex]',
            ),
          );
        if (!interativo) {
          botaoToggleRef.current?.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [aberto]);

  return (
    <div
      ref={containerRef}
      className={styles.wrapper}
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setAberto(false);
      }}
    >
      <button
        ref={botaoToggleRef}
        type="button"
        className={`${styles.trigger} ${temAjusteAtivo ? styles.triggerActive : ''}`.trim()}
        aria-expanded={aberto}
        aria-controls={aberto ? 'painel-acessibilidade' : undefined}
        onClick={() => setAberto((anterior) => !anterior)}
      >
        <svg
          className={styles.triggerIcon}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="4" y1="7" x2="20" y2="7" />
          <circle cx="9" cy="7" r="2" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <circle cx="15" cy="12" r="2" />
          <line x1="4" y1="17" x2="20" y2="17" />
          <circle cx="10" cy="17" r="2" />
        </svg>
        <span>Acessibilidade</span>
      </button>

      {/* Região acessível que anuncia cada mudança para leitores de tela */}
      <span className="sr-only" role="status" aria-live="polite">
        {mensagemStatus}
      </span>

      {aberto && (
        <section
          id="painel-acessibilidade"
          aria-label="Opções de acessibilidade"
          className={styles.panel}
        >
          <div className={styles.panelHeader}>
            <div>
              <h2 className={styles.panelTitle}>Acessibilidade</h2>
              <p className={styles.panelSubtitle}>
                Ajuste o tamanho do texto, o contraste e as cores.
              </p>
            </div>
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Fechar painel de acessibilidade"
              onClick={() => {
                setAberto(false);
                botaoToggleRef.current?.focus();
              }}
            >
              <svg
                className={styles.closeIcon}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            </button>
          </div>

          <div className={styles.group}>
            <div className={styles.groupHeader}>
              <h3 className={styles.groupTitle}>Tamanho do texto</h3>
              <span className={styles.scaleBadge}>{rotuloFonteAtual}</span>
            </div>

            <div
              className={styles.fontControls}
              role="group"
              aria-label="Ajustar tamanho do texto"
            >
              <button
                type="button"
                className={styles.fontButton}
                onClick={diminuirFonte}
                disabled={!podeDiminuirFonte}
                aria-label="Diminuir tamanho do texto"
              >
                Diminuir
              </button>
              <button
                type="button"
                className={`${styles.fontButton} ${configuracao.escalaFonte === '100' ? styles.optionButtonActive : ''}`.trim()}
                onClick={resetarFonte}
                aria-pressed={configuracao.escalaFonte === '100'}
                aria-label="Padrão, restaurar tamanho do texto (100%)"
              >
                Padrão
              </button>
              <button
                type="button"
                className={styles.fontButton}
                onClick={aumentarFonte}
                disabled={!podeAumentarFonte}
                aria-label="Aumentar tamanho do texto"
              >
                Aumentar
              </button>
            </div>
          </div>

          <div className={styles.group}>
            <h3 className={styles.groupTitle}>Contraste</h3>
            <div
              className={styles.optionStack}
              role="group"
              aria-label="Escolher contraste"
            >
              {OPCOES_CONTRASTE.map((opcao) => {
                const ativo = configuracao.contraste === opcao.id;
                return (
                  <button
                    key={opcao.id}
                    type="button"
                    aria-pressed={ativo}
                    className={`${styles.optionButton} ${ativo ? styles.optionButtonActive : ''}`.trim()}
                    onClick={() => setContraste(opcao.id)}
                  >
                    <span className={styles.optionHeader}>
                      <span className={styles.optionLabel}>{opcao.rotulo}</span>
                      {ativo && (
                        <svg
                          className={styles.optionCheckIcon}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                    <span
                      className={`${styles.optionDetail} ${ativo ? styles.optionDetailActive : ''}`.trim()}
                    >
                      {opcao.descricao}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.group}>
            <h3 className={styles.groupTitle}>Daltonismo</h3>
            <p className={styles.groupHint}>
              Os avisos e status também usam ícones e bordas, não apenas cor.
            </p>
            <div
              className={styles.optionStack}
              role="group"
              aria-label="Escolher modo de daltonismo"
            >
              {OPCOES_DALTONISMO.map((opcao) => {
                const ativo = configuracao.daltonismo === opcao.id;
                return (
                  <button
                    key={opcao.id}
                    type="button"
                    aria-pressed={ativo}
                    className={`${styles.optionButton} ${ativo ? styles.optionButtonActive : ''}`.trim()}
                    onClick={() => setDaltonismo(opcao.id)}
                  >
                    <span className={styles.optionHeader}>
                      <span className={styles.optionLabel}>{opcao.rotulo}</span>
                      {ativo && (
                        <svg
                          className={styles.optionCheckIcon}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                    <span
                      className={`${styles.optionDetail} ${ativo ? styles.optionDetailActive : ''}`.trim()}
                    >
                      {opcao.descricao}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.panelFooter}>
            <Button
              variant="outline"
              fullWidth
              onClick={restaurarPadrao}
              disabled={!temAjusteAtivo}
            >
              Restaurar padrão
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
