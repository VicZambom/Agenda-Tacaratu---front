import { useRef, useState } from 'react';
import { Badge } from '../../../../components/Badge/Badge';
import { Button } from '../../../../components/Button/Button';
import { SelectField } from '../../../../components/Form/SelectField';
import { TextAreaField } from '../../../../components/Form/TextAreaField';
import { TextField } from '../../../../components/Form/TextField';
import { Icon } from '../../../../components/Icon/Icon';
import {
  ORDEM_TIPOS_AVISO,
  TIPOS_AVISO,
} from '../../../../constants/diretorio';
import { hoje } from '../../../Agenda/consulta';
import { gerarId } from '../../../../services/mock/latencia';
import type { AvisoUnidade, TipoAviso } from '../../../../types/diretorio';
import { situacaoAviso, type SituacaoAviso } from '../../../../utils/diretorio';
import styles from '../Diretorio.module.css';

const SELOS: Record<
  SituacaoAviso,
  {
    rotulo: string;
    tom: 'aviso' | 'info' | 'neutro';
    estilo: 'solido' | 'contorno' | 'tracejado';
  }
> = {
  vigente: { rotulo: 'Em vigor', tom: 'aviso', estilo: 'solido' },
  agendado: { rotulo: 'Agendado', tom: 'info', estilo: 'contorno' },
  encerrado: { rotulo: 'Encerrado', tom: 'neutro', estilo: 'tracejado' },
};

interface ListaAvisosProps {
  avisos: AvisoUnidade[];
  onChange: (avisos: AvisoUnidade[]) => void;
  erros: Record<string, string>;
  disabled?: boolean;
}

/**
 * RF-039 — Avisos por unidade (serviço indisponível, horário alterado ou
 * ponto facultativo) com período de vigência. Fora do período, o aviso
 * some do site público sozinho.
 */
export function ListaAvisos({
  avisos,
  onChange,
  erros,
  disabled,
}: ListaAvisosProps) {
  const [aviso, setAviso] = useState('');
  const refAdicionar = useRef<HTMLButtonElement>(null);
  const dia = hoje();

  const alterar = (novo: AvisoUnidade) =>
    onChange(avisos.map((a) => (a.id === novo.id ? novo : a)));

  const remover = (alvo: AvisoUnidade, indice: number) => {
    onChange(avisos.filter((a) => a.id !== alvo.id));
    setAviso(`Aviso ${indice + 1} removido.`);
    refAdicionar.current?.focus();
  };

  const adicionar = () => {
    const novo: AvisoUnidade = {
      id: gerarId('aviso'),
      tipo: 'horario-alterado',
      descricao: '',
      inicio: dia,
      fim: dia,
    };
    onChange([...avisos, novo]);
    setAviso('Novo aviso adicionado ao final da lista.');
    window.setTimeout(
      () => document.getElementById(`aviso-${novo.id}-tipo`)?.focus(),
      0,
    );
  };

  return (
    <>
      {avisos.length === 0 && (
        <p className={styles.vazio}>Nenhum aviso cadastrado.</p>
      )}
      <ul className={styles.itens}>
        {avisos.map((item, indice) => {
          const base = `aviso-${item.id}`;
          const selo = SELOS[situacaoAviso(item, dia)];
          return (
            <li key={item.id}>
              <fieldset className={styles.subitem}>
                <legend className={styles.subitemTitulo}>
                  Aviso {indice + 1}: {TIPOS_AVISO[item.tipo].rotulo}
                </legend>
                <div>
                  <Badge tom={selo.tom} estilo={selo.estilo}>
                    {selo.rotulo}
                  </Badge>
                </div>
                <SelectField
                  id={`${base}-tipo`}
                  label="Tipo de aviso"
                  value={item.tipo}
                  onChange={(tipo) =>
                    alterar({ ...item, tipo: tipo as TipoAviso })
                  }
                  opcoes={ORDEM_TIPOS_AVISO.map((tipo) => ({
                    valor: tipo,
                    rotulo: TIPOS_AVISO[tipo].rotulo,
                  }))}
                  disabled={disabled}
                />
                <TextAreaField
                  id={`${base}-descricao`}
                  label="Mensagem para o cidadão"
                  value={item.descricao}
                  onChange={(descricao) => alterar({ ...item, descricao })}
                  dica="Diga o que muda e o que a pessoa deve fazer."
                  erro={erros[`${base}-descricao`]}
                  obrigatorio
                  maxLength={280}
                  linhas={2}
                  disabled={disabled}
                />
                <div className={styles.duasColunas}>
                  <TextField
                    id={`${base}-inicio`}
                    label="Vale a partir de"
                    type="date"
                    value={item.inicio}
                    onChange={(inicio) => alterar({ ...item, inicio })}
                    erro={erros[`${base}-inicio`]}
                    obrigatorio
                    disabled={disabled}
                  />
                  <TextField
                    id={`${base}-fim`}
                    label="Vale até"
                    type="date"
                    value={item.fim}
                    onChange={(fim) => alterar({ ...item, fim })}
                    min={item.inicio}
                    erro={erros[`${base}-fim`]}
                    obrigatorio
                    disabled={disabled}
                  />
                </div>
                {!disabled && (
                  <div>
                    <Button
                      variant="ghost"
                      tamanho="sm"
                      icone={<Icon nome="fechar" tamanho="sm" />}
                      onClick={() => remover(item, indice)}
                    >
                      Remover aviso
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
            Adicionar aviso
          </Button>
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {aviso}
      </p>
    </>
  );
}
