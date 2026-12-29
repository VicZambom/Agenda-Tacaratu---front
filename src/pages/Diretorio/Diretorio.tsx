import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../components/Button/Button';
import { TextField } from '../../components/Form/TextField';
import { Icon } from '../../components/Icon/Icon';
import { INSTITUCIONAL_PADRAO } from '../../constants/institucional';
import type { LeituraDiretorio } from '../../types/diretorio';
import type { ConfiguracaoInstitucional } from '../../types/institucional';
import { valoresUnicos } from '../../utils/diretorio';
import { plural } from '../../utils/texto';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import { hoje } from '../Agenda/consulta';
import {
  buscarUnidades,
  conferirFiltros,
  lerRetorno,
  semFiltros,
} from './busca';
import { CartaoUnidade } from './CartaoUnidade';
import { Contatos } from './Contatos';
import { FiltroUnidades } from './FiltroUnidades';
import styles from './Diretorio.module.css';

export interface DiretorioProps {
  leitura: LeituraDiretorio;
  institucional?: ConfiguracaoInstitucional;
}

/**
 * T-08 — Diretório público de unidades (RF-035 a RF-041 / RF-086):
 * busca por nome, serviço e bairro; diretório visual por localidade com
 * ponto de referência e rota descritiva (sem mapa externo); avisos em
 * vigor; contatos de ouvidoria e denúncia; e versão para salvar em PDF.
 */
export function Diretorio({
  leitura,
  institucional = INSTITUCIONAL_PADRAO,
}: DiretorioProps) {
  useTituloPagina('Unidades de saúde');
  const [retorno] = useState(lerRetorno);
  const [escolha, setFiltros] = useState(retorno?.filtros ?? semFiltros);
  const refBusca = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function restaurar(id?: string) {
      if (id && leitura.estado === 'pronto') {
        history.replaceState({ ...history.state, diretorio: null }, '');
        const alvo =
          document.getElementById('diretorio-aviso') ??
          document.getElementById(id) ??
          refBusca.current ??
          document.getElementById('diretorio-vazio');
        alvo?.focus({ preventScroll: true });
        alvo?.scrollIntoView({ block: 'center', behavior: 'instant' });
      } else if (!id && location.hash) {
        const alvo = document.getElementById(
          decodeURIComponent(location.hash.slice(1)),
        );
        alvo?.scrollIntoView();
        alvo?.focus({ preventScroll: true });
      }
    }
    restaurar(retorno?.id);
    // Ao voltar pelo cache de navegação, o componente continua montado.
    function aoVoltar(evento: PageTransitionEvent) {
      if (evento.persisted) restaurar(lerRetorno()?.id);
    }
    window.addEventListener('pageshow', aoVoltar);
    return () => window.removeEventListener('pageshow', aoVoltar);
  }, [leitura.estado, retorno]);

  const todas = useMemo(() => {
    if (leitura.estado !== 'pronto') return [];
    return leitura.unidades.map((u) => ({
      ...u,
      localidade: u.localidade?.trim() || 'Localidade não informada',
      servicos: [
        ...new Set((u.servicos ?? []).map((s) => s.trim()).filter(Boolean)),
      ],
    }));
  }, [leitura]);
  const servicos = valoresUnicos(todas.flatMap((u) => u.servicos));
  const locais = valoresUnicos(todas.map((u) => u.localidade));
  const { filtros, aviso } =
    leitura.estado === 'pronto'
      ? conferirFiltros(escolha, servicos, locais)
      : { filtros: escolha, aviso: '' };
  const { busca, servico, localidade } = filtros;
  const filtradas = buscarUnidades(todas, filtros);
  const localidades = valoresUnicos(filtradas.map((u) => u.localidade));
  const filtrando = Boolean(busca.trim() || servico || localidade);
  const dia = hoje();

  const limpar = () => {
    setFiltros(semFiltros);
    refBusca.current?.focus();
  };

  return (
    <div className={styles.diretorio} id="diretorio-impressao">
      <nav
        aria-label="Você está em"
        className={`${styles.trilha} ${styles.semImpressao}`}
      >
        <a href="/">Início</a>
        <Icon nome="seta-baixo" className={styles.separador} />
        <span aria-current="page">Unidades de saúde</span>
      </nav>

      {/* div (e não header): a impressão esconde os <header> da página */}
      <div className={styles.topo}>
        <div>
          <p className={styles.sobretitulo}>Diretório de unidades</p>
          <h1>Unidades de saúde de Tacaratu</h1>
          <p className={styles.introducao}>
            Endereço, horário, serviços e contatos de cada unidade. Veja também
            como chegar sem precisar de mapa.
          </p>
        </div>
        {leitura.estado === 'pronto' && (
          <div className={`${styles.pdf} ${styles.semImpressao}`}>
            <Button
              variant="outline"
              icone={<Icon nome="imprimir" tamanho="sm" />}
              onClick={() => window.print()}
              aria-describedby="dica-pdf"
            >
              Salvar em PDF ou imprimir
            </Button>
            <p id="dica-pdf" className={styles.dica}>
              Na janela que abrir, escolha “Salvar como PDF” para guardar e ver
              sem internet.
            </p>
          </div>
        )}
      </div>

      {leitura.estado !== 'pronto' ? (
        <p className={styles.estado} role="status">
          {leitura.estado === 'carregando'
            ? 'Carregando as unidades…'
            : 'O diretório de unidades está indisponível no momento. Use os contatos abaixo.'}
        </p>
      ) : todas.length === 0 ? (
        <p
          id="diretorio-vazio"
          className={styles.estado}
          role="status"
          tabIndex={-1}
        >
          Nenhuma unidade foi publicada até o momento.
        </p>
      ) : (
        <>
          {aviso && (
            <p
              id="diretorio-aviso"
              className={styles.estado}
              role="status"
              tabIndex={-1}
            >
              {aviso}
            </p>
          )}
          <div
            role="search"
            aria-label="Buscar unidades"
            className={`${styles.filtros} ${styles.semImpressao}`}
          >
            <TextField
              id="diretorio-busca"
              ref={refBusca}
              label="Buscar"
              type="search"
              value={busca}
              onChange={(busca) => setFiltros({ ...filtros, busca })}
              dica="Nome da unidade, serviço, bairro ou localidade."
              iconeInicial={<Icon nome="buscar" tamanho="sm" />}
              autoComplete="off"
            />
            <FiltroUnidades
              id="diretorio-servico"
              label="Serviço"
              value={servico}
              onChange={(servico) => setFiltros({ ...filtros, servico })}
              opcaoVazia="Todos os serviços"
              opcoes={servicos}
            />
            <FiltroUnidades
              id="diretorio-localidade"
              label="Localidade"
              value={localidade}
              onChange={(localidade) => setFiltros({ ...filtros, localidade })}
              opcaoVazia="Todas as localidades"
              opcoes={locais}
            />
            {filtrando && (
              <div className={styles.limpar}>
                <Button variant="ghost" onClick={limpar}>
                  Limpar busca
                </Button>
              </div>
            )}
          </div>

          <p className={styles.contagem} role="status">
            {plural(
              filtradas.length,
              'unidade encontrada',
              'unidades encontradas',
            )}
          </p>

          {filtradas.length === 0 ? (
            <div className={styles.vazio}>
              <h2>Nenhuma unidade encontrada</h2>
              <p>Tente outro nome ou outro serviço, ou limpe a busca.</p>
            </div>
          ) : (
            localidades.map((nomeLocalidade) => (
              <section
                key={nomeLocalidade}
                className={styles.grupo}
                aria-labelledby={`local-${encodeURIComponent(nomeLocalidade)}`}
              >
                <h2
                  id={`local-${encodeURIComponent(nomeLocalidade)}`}
                  className={styles.grupoTitulo}
                >
                  <Icon nome="local" />
                  {nomeLocalidade}
                </h2>
                <ul className={styles.unidades}>
                  {filtradas
                    .filter((u) => u.localidade === nomeLocalidade)
                    .map((u) => (
                      <li key={u.id}>
                        <CartaoUnidade
                          unidade={u}
                          dia={dia}
                          filtros={filtros}
                        />
                      </li>
                    ))}
                </ul>
              </section>
            ))
          )}
        </>
      )}

      <Contatos institucional={institucional} />
    </div>
  );
}
