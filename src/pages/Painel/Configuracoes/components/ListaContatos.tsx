import { useRef, useState } from 'react';
import { Button } from '../../../../components/Button/Button';
import { CanalOficialCampos } from '../../../../components/CanalOficialCampos/CanalOficialCampos';
import { SelectField } from '../../../../components/Form/SelectField';
import { TextField } from '../../../../components/Form/TextField';
import { Icon } from '../../../../components/Icon/Icon';
import { FINALIDADES_CONTATO } from '../../../../constants/institucional';
import { gerarId } from '../../../../services/mock/latencia';
import type {
  ContatoInstitucional,
  FinalidadeContato,
} from '../../../../types/institucional';
import styles from '../Configuracoes.module.css';

interface ListaContatosProps {
  contatos: ContatoInstitucional[];
  onChange: (contatos: ContatoInstitucional[]) => void;
  erros: Record<string, string>;
  disabled?: boolean;
}

/** RF-040 — Contatos institucionais e canais de ouvidoria e de denúncia. */
export function ListaContatos({
  contatos,
  onChange,
  erros,
  disabled,
}: ListaContatosProps) {
  const [aviso, setAviso] = useState('');
  const refAdicionar = useRef<HTMLButtonElement>(null);

  const alterar = (contato: ContatoInstitucional) =>
    onChange(contatos.map((c) => (c.id === contato.id ? contato : c)));

  const remover = (contato: ContatoInstitucional) => {
    onChange(contatos.filter((c) => c.id !== contato.id));
    setAviso(`Contato “${contato.rotulo || 'sem nome'}” removido.`);
    refAdicionar.current?.focus();
  };

  const adicionar = () => {
    const novo: ContatoInstitucional = {
      id: gerarId('contato'),
      finalidade: 'atendimento',
      rotulo: '',
      tipo: 'telefone',
      valor: '',
      validadoSMS: false,
    };
    onChange([...contatos, novo]);
    setAviso('Novo contato adicionado ao final da lista.');
    window.setTimeout(
      () => document.getElementById(`contato-${novo.id}-rotulo`)?.focus(),
      0,
    );
  };

  return (
    <>
      {contatos.length === 0 && (
        <p className={styles.vazio}>Nenhum contato cadastrado.</p>
      )}
      <ul className={styles.itens}>
        {contatos.map((contato, indice) => {
          const base = `contato-${contato.id}`;
          return (
            <li key={contato.id}>
              <fieldset className={styles.item}>
                <legend className={styles.itemTitulo}>
                  Contato {indice + 1}
                  {contato.rotulo.trim() && `: ${contato.rotulo.trim()}`}
                </legend>
                <div className={styles.duasColunas}>
                  <SelectField
                    id={`${base}-finalidade`}
                    label="Finalidade"
                    value={contato.finalidade}
                    onChange={(finalidade) =>
                      alterar({
                        ...contato,
                        finalidade: finalidade as FinalidadeContato,
                      })
                    }
                    opcoes={Object.entries(FINALIDADES_CONTATO).map(
                      ([valor, { rotulo }]) => ({ valor, rotulo }),
                    )}
                    dica={FINALIDADES_CONTATO[contato.finalidade].descricao}
                    disabled={disabled}
                  />
                  <TextField
                    id={`${base}-rotulo`}
                    label="Nome mostrado no site"
                    value={contato.rotulo}
                    onChange={(rotulo) => alterar({ ...contato, rotulo })}
                    dica="Exemplo: Ouvidoria do município"
                    erro={erros[`${base}-rotulo`]}
                    obrigatorio
                    autoComplete="off"
                    disabled={disabled}
                  />
                </div>
                <CanalOficialCampos
                  idBase={base}
                  canal={contato}
                  onChange={(canal) => alterar({ ...contato, ...canal })}
                  erroValor={erros[`${base}-valor`]}
                  disabled={disabled}
                />
                {!disabled && (
                  <div>
                    <Button
                      variant="ghost"
                      tamanho="sm"
                      icone={<Icon nome="fechar" tamanho="sm" />}
                      onClick={() => remover(contato)}
                    >
                      Remover contato
                      <span className="sr-only"> {indice + 1}</span>
                    </Button>
                  </div>
                )}
              </fieldset>
            </li>
          );
        })}
      </ul>
      {!disabled && (
        <div>
          <Button
            ref={refAdicionar}
            variant="outline"
            icone={<Icon nome="mais" tamanho="sm" />}
            onClick={adicionar}
          >
            Adicionar contato
          </Button>
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {aviso}
      </p>
    </>
  );
}
