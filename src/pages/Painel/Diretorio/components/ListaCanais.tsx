import { useRef, useState } from 'react';
import { Button } from '../../../../components/Button/Button';
import { CanalOficialCampos } from '../../../../components/CanalOficialCampos/CanalOficialCampos';
import { Icon } from '../../../../components/Icon/Icon';
import { CANAIS } from '../../../../constants/canais';
import { gerarId } from '../../../../services/mock/latencia';
import type { CanalOficial } from '../../../../types/canais';
import styles from '../Diretorio.module.css';

interface ListaCanaisProps {
  canais: CanalOficial[];
  onChange: (canais: CanalOficial[]) => void;
  erros: Record<string, string>;
  disabled?: boolean;
}

/** RF-086 — Canais oficiais de atendimento da unidade. */
export function ListaCanais({
  canais,
  onChange,
  erros,
  disabled,
}: ListaCanaisProps) {
  const [aviso, setAviso] = useState('');
  const refAdicionar = useRef<HTMLButtonElement>(null);

  const remover = (canal: CanalOficial, indice: number) => {
    onChange(canais.filter((c) => c.id !== canal.id));
    setAviso(`Canal ${indice + 1} (${CANAIS[canal.tipo].rotulo}) removido.`);
    refAdicionar.current?.focus();
  };

  const adicionar = () => {
    const novo: CanalOficial = {
      id: gerarId('canal'),
      tipo: 'whatsapp',
      valor: '',
      validadoSMS: false,
    };
    onChange([...canais, novo]);
    setAviso('Novo canal adicionado ao final da lista.');
    window.setTimeout(
      () => document.getElementById(`canal-${novo.id}-tipo`)?.focus(),
      0,
    );
  };

  return (
    <>
      {canais.length === 0 && (
        <p className={styles.vazio}>
          Nenhum canal além do telefone da unidade.
        </p>
      )}
      <ul className={styles.itens}>
        {canais.map((canal, indice) => (
          <li key={canal.id}>
            <fieldset className={styles.subitem}>
              <legend className={styles.subitemTitulo}>
                Canal {indice + 1}: {CANAIS[canal.tipo].rotulo}
              </legend>
              <CanalOficialCampos
                idBase={`canal-${canal.id}`}
                canal={canal}
                onChange={(novo) =>
                  onChange(canais.map((c) => (c.id === canal.id ? novo : c)))
                }
                erroValor={erros[`canal-${canal.id}-valor`]}
                disabled={disabled}
              />
              {!disabled && (
                <div>
                  <Button
                    variant="ghost"
                    tamanho="sm"
                    icone={<Icon nome="fechar" tamanho="sm" />}
                    onClick={() => remover(canal, indice)}
                  >
                    Remover canal
                    <span className="sr-only"> {indice + 1}</span>
                  </Button>
                </div>
              )}
            </fieldset>
          </li>
        ))}
      </ul>
      {!disabled && (
        <div>
          <Button
            ref={refAdicionar}
            variant="outline"
            icone={<Icon nome="mais" tamanho="sm" />}
            onClick={adicionar}
          >
            Adicionar canal
          </Button>
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {aviso}
      </p>
    </>
  );
}
