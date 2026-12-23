import { useState } from 'react';
import { Icon } from '../../../../components/Icon/Icon';
import { SECOES_INICIO } from '../../../../constants/institucional';
import type { SecaoInicio } from '../../../../types/institucional';
import styles from '../Configuracoes.module.css';

interface OrdemInicioProps {
  ordem: SecaoInicio[];
  onChange: (ordem: SecaoInicio[]) => void;
  disabled?: boolean;
}

/**
 * Regra de priorização editorial (RF-075): ordem dos blocos da página
 * inicial. Usa botões "Subir" e "Descer" em vez de arrastar, para funcionar
 * com teclado, leitor de tela e toque.
 */
export function OrdemInicio({ ordem, onChange, disabled }: OrdemInicioProps) {
  const [aviso, setAviso] = useState('');

  const mover = (indice: number, delta: -1 | 1) => {
    const destino = indice + delta;
    const nova = [...ordem];
    [nova[indice], nova[destino]] = [nova[destino], nova[indice]];
    onChange(nova);
    const secao = ordem[indice];
    setAviso(
      `${SECOES_INICIO[secao].rotulo} agora está na posição ${destino + 1} de ${ordem.length}.`,
    );
    // Mantém o foco no bloco que mudou de lugar.
    const alvo = destino === 0 || destino === ordem.length - 1 ? -delta : delta;
    window.setTimeout(
      () =>
        document
          .getElementById(`ordem-${secao}-${alvo === -1 ? 'subir' : 'descer'}`)
          ?.focus(),
      0,
    );
  };

  return (
    <>
      <ol className={styles.ordem}>
        {ordem.map((secao, indice) => (
          <li key={secao} className={styles.ordemItem}>
            <span className={styles.ordemPosicao} aria-hidden="true">
              {indice + 1}
            </span>
            <div className={styles.ordemTexto}>
              <strong>{SECOES_INICIO[secao].rotulo}</strong>
              <span>{SECOES_INICIO[secao].descricao}</span>
            </div>
            {!disabled && (
              <div className={styles.ordemAcoes}>
                <button
                  type="button"
                  id={`ordem-${secao}-subir`}
                  className={styles.ordemBotao}
                  onClick={() => mover(indice, -1)}
                  disabled={indice === 0}
                >
                  <Icon nome="seta-baixo" className={styles.girar} />
                  <span>Subir</span>
                  <span className="sr-only">
                    {' '}
                    {SECOES_INICIO[secao].rotulo}
                  </span>
                </button>
                <button
                  type="button"
                  id={`ordem-${secao}-descer`}
                  className={styles.ordemBotao}
                  onClick={() => mover(indice, 1)}
                  disabled={indice === ordem.length - 1}
                >
                  <Icon nome="seta-baixo" />
                  <span>Descer</span>
                  <span className="sr-only">
                    {' '}
                    {SECOES_INICIO[secao].rotulo}
                  </span>
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>
      <p className="sr-only" role="status" aria-live="polite">
        {aviso}
      </p>
    </>
  );
}
