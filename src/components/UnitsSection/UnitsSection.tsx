import { useRef, useState } from 'react';
import type { Unidade, Leitura } from '../../pages/Agenda/consulta';
import { caminho, inicial, leituraValida } from '../../pages/Agenda/consulta';
import { Button } from '../Button/Button';
import { ButtonLink } from '../Button/ButtonLink';
import styles from './UnitsSection.module.css';
function normalizarTexto(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

interface UnitsSectionProps {
  unidades: Unidade[];
  leitura: Leitura;
}

export function UnitsSection({ unidades, leitura }: UnitsSectionProps) {
  const [comVagas, filtrarVagas] = useState(false);
  const disponiveis =
    leitura.estado === 'pronto' &&
    !leitura.copiaEm &&
    leituraValida(leitura.itens)
      ? new Set(
          leitura.itens
            .filter((i) => i.situacao === 'disponivel')
            .map((i) => i.unidadeId),
        )
      : null;
  const somenteVagas = !!disponiveis && comVagas;
  const [termoBusca, setTermoBusca] = useState('');
  const [localidade, selecionar] = useState('');
  const localidades = [...new Set(unidades.map((u) => u.localidade))];
  const entrada = useRef<HTMLInputElement>(null);
  const unidadesFiltradas = unidades.filter(
    (u) =>
      (!somenteVagas || disponiveis.has(u.id)) &&
      (!localidade || u.localidade === localidade) &&
      normalizarTexto(
        [u.nome, u.localidade, u.endereco, u.bairro].join(' '),
      ).includes(normalizarTexto(termoBusca.trim())),
  );
  return (
    <section
      id="unidades"
      tabIndex={-1}
      className={styles.section}
      aria-labelledby="titulo-unidades"
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.overline}>Postos de saúde de Tacaratu</p>
          <h2 id="titulo-unidades" className={styles.title}>
            Encontre uma unidade de saúde perto de você
          </h2>
          <p className={styles.subtitle}>
            Consulte as unidades e veja os horários disponíveis sem precisar
            criar conta.
          </p>
        </div>

        {unidades.length === 0 ? (
          <div className={styles.emptyState} role="status" aria-live="polite">
            <p className={styles.emptyText}>
              {leitura.estado === 'carregando'
                ? 'Carregando unidades…'
                : 'A lista de unidades está indisponível no momento.'}
            </p>
            <ButtonLink href="/agenda" variant="outline">
              Abrir agenda de serviços
            </ButtonLink>
          </div>
        ) : (
          <>
            <div className={styles.controls}>
              <div className={styles.searchGroup}>
                <label htmlFor="busca-unidades" className={styles.searchLabel}>
                  Buscar por nome da unidade ou região
                </label>
                <div className={styles.searchField}>
                  <svg
                    className={styles.searchIcon}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    id="busca-unidades"
                    ref={entrada}
                    type="search"
                    className={styles.searchInput}
                    value={termoBusca}
                    onChange={(evento) => setTermoBusca(evento.target.value)}
                    placeholder="Nome, bairro ou localidade"
                  />
                </div>
              </div>
              <div
                role="group"
                aria-label="Filtrar unidades"
                className={styles.filterGroup}
              >
                {[
                  {
                    id: 'todas',
                    rotulo: 'Todas',
                    ativo: !localidade && !somenteVagas,
                    acao: () => {
                      selecionar('');
                      filtrarVagas(false);
                    },
                  },
                  ...(disponiveis
                    ? [
                        {
                          id: 'vagas',
                          rotulo: 'Com vagas',
                          ativo: somenteVagas,
                          acao: () => filtrarVagas(!somenteVagas),
                        },
                      ]
                    : []),
                  ...localidades.map((local) => ({
                    id: 'local-' + local,
                    rotulo: local,
                    ativo: localidade === local,
                    acao: () => selecionar(localidade === local ? '' : local),
                  })),
                ].map(({ id, rotulo, ativo, acao }) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={ativo}
                    onClick={acao}
                    className={`${styles.filterButton} ${ativo ? styles.filterButtonActive : ''}`}
                  >
                    {ativo && (
                      <svg
                        className={styles.filterCheckIcon}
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
                    <span>{rotulo}</span>
                  </button>
                ))}
              </div>
            </div>
            <p
              className={styles.resultCount}
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              {unidadesFiltradas.length === 1
                ? '1 unidade encontrada'
                : unidadesFiltradas.length + ' unidades encontradas'}
            </p>
            {!unidadesFiltradas.length ? (
              <div className={styles.emptyState}>
                <h3 className={styles.emptyTitle}>
                  Nenhuma unidade encontrada
                </h3>
                <p className={styles.emptyText}>
                  Tente outro nome ou limpe os filtros.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setTermoBusca('');
                    filtrarVagas(false);
                    selecionar('');
                    entrada.current?.focus();
                  }}
                >
                  Limpar busca
                </Button>
              </div>
            ) : (
              <ul className={styles.unitGrid}>
                {unidadesFiltradas.map((u) => (
                  <li key={u.id} className={styles.unitListItem}>
                    <article className={styles.unitCard}>
                      <h3 className={styles.unitName}>{u.nome}</h3>
                      <p className={styles.unitLocation}>
                        <svg
                          className={styles.locationIcon}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
                          <circle cx="12" cy="11" r="2.5" />
                        </svg>
                        <span>
                          {u.endereco}
                          {!normalizarTexto(u.endereco).includes(
                            normalizarTexto(u.localidade),
                          ) && ' • ' + u.localidade}
                        </span>
                      </p>
                      {u.telefone && (
                        <p className={styles.unitLocation}>
                          <span>Contato da unidade</span>
                          <a href={'tel:+55' + u.telefone.replace(/\D/g, '')}>
                            {u.telefone}
                          </a>
                        </p>
                      )}
                      {disponiveis && (
                        <div className={styles.summaryBlock}>
                          <p
                            className={
                              disponiveis.has(u.id)
                                ? styles.availabilityAvailable
                                : styles.availabilityUnavailable
                            }
                          >
                            <svg
                              className={styles.availabilityIcon}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <circle cx="12" cy="12" r="10" />
                              {disponiveis.has(u.id) ? (
                                <polyline points="8 12 11 15 16 9" />
                              ) : (
                                <line x1="8" y1="12" x2="16" y2="12" />
                              )}
                            </svg>
                            <span>
                              {disponiveis.has(u.id)
                                ? 'Há horários com vagas'
                                : 'Nenhuma vaga publicada'}
                            </span>
                          </p>
                        </div>
                      )}
                      <ButtonLink
                        fullWidth
                        variant="outline"
                        href={caminho({ ...inicial, unidade: u.id })}
                      >
                        Ver agenda<span className="sr-only"> de {u.nome}</span>
                      </ButtonLink>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </section>
  );
}
