import { useRef, useState } from 'react';
import { Button } from '../../../../components/Button/Button';
import { TextField } from '../../../../components/Form/TextField';
import { Icon } from '../../../../components/Icon/Icon';
import { gerarId } from '../../../../services/mock/latencia';
import type { LinkOficial } from '../../../../types/institucional';
import styles from '../Configuracoes.module.css';

interface ListaLinksProps {
  links: LinkOficial[];
  onChange: (links: LinkOficial[]) => void;
  erros: Record<string, string>;
  disabled?: boolean;
}

/** RF-075 / RF-084 — Links oficiais (portal da Prefeitura e redes sociais). */
export function ListaLinks({
  links,
  onChange,
  erros,
  disabled,
}: ListaLinksProps) {
  const [aviso, setAviso] = useState('');
  const refAdicionar = useRef<HTMLButtonElement>(null);

  const alterar = (link: LinkOficial) =>
    onChange(links.map((l) => (l.id === link.id ? link : l)));

  const remover = (link: LinkOficial) => {
    onChange(links.filter((l) => l.id !== link.id));
    setAviso(`Link “${link.rotulo || 'sem nome'}” removido.`);
    refAdicionar.current?.focus();
  };

  const adicionar = () => {
    const novo: LinkOficial = { id: gerarId('link'), rotulo: '', url: '' };
    onChange([...links, novo]);
    setAviso('Novo link adicionado ao final da lista.');
    window.setTimeout(
      () => document.getElementById(`link-${novo.id}-rotulo`)?.focus(),
      0,
    );
  };

  return (
    <>
      {links.length === 0 && (
        <p className={styles.vazio}>Nenhum link cadastrado.</p>
      )}
      <ul className={styles.itens}>
        {links.map((link, indice) => {
          const base = `link-${link.id}`;
          return (
            <li key={link.id}>
              <fieldset className={styles.item}>
                <legend className={styles.itemTitulo}>
                  Link {indice + 1}
                  {link.rotulo.trim() && `: ${link.rotulo.trim()}`}
                </legend>
                <div className={styles.duasColunas}>
                  <TextField
                    id={`${base}-rotulo`}
                    label="Nome do link"
                    value={link.rotulo}
                    onChange={(rotulo) => alterar({ ...link, rotulo })}
                    dica="Exemplo: Instagram da Prefeitura"
                    erro={erros[`${base}-rotulo`]}
                    obrigatorio
                    autoComplete="off"
                    disabled={disabled}
                  />
                  <TextField
                    id={`${base}-url`}
                    label="Endereço (URL)"
                    value={link.url}
                    onChange={(url) => alterar({ ...link, url })}
                    dica="Comece com https://"
                    erro={erros[`${base}-url`]}
                    obrigatorio
                    inputMode="text"
                    autoComplete="off"
                    disabled={disabled}
                  />
                </div>
                {!disabled && (
                  <div>
                    <Button
                      variant="ghost"
                      tamanho="sm"
                      icone={<Icon nome="fechar" tamanho="sm" />}
                      onClick={() => remover(link)}
                    >
                      Remover link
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
            Adicionar link
          </Button>
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {aviso}
      </p>
    </>
  );
}
