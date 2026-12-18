import { useState } from 'react';
import type { UnidadeSaude } from '../../types';
import { Button } from '../Button/Button';
import styles from './UnitsSection.module.css';

type FiltroUnidades =
  'todas' | 'livres' | 'campanha' | 'urbana' | 'distrito-rural';

export interface UnitsSectionProps {
  unidades: UnidadeSaude[];
  onSelecionarUnidade: (unidade: UnidadeSaude) => void;
}

const OPCOES_FILTRO: { id: FiltroUnidades; rotulo: string }[] = [
  { id: 'todas', rotulo: 'Todos' },
  { id: 'livres', rotulo: 'Com vagas' },
  { id: 'campanha', rotulo: 'Campanha do mês' },
  { id: 'urbana', rotulo: 'Cidade' },
  { id: 'distrito-rural', rotulo: 'Distrito e zona rural' },
];

/** Remove acentos e deixa minúsculo para facilitar a busca digitada pelo cidadão. */
function normalizarTexto(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Seção de postos de saúde (UBS) com design calmo e respirável:
 * busca e filtros leves, cards limpos sem caixas aninhadas e revelação
 * progressiva dos horários via "Ver horários" (aria-expanded).
 */
export function UnitsSection({
  unidades,
  onSelecionarUnidade,
}: UnitsSectionProps) {
  const [termoBusca, setTermoBusca] = useState('');
  const [filtroAtivo, setFiltroAtivo] = useState<FiltroUnidades>('todas');
  const [horariosAbertosIds, setHorariosAbertosIds] = useState<string[]>([]);

  const termoNormalizado = normalizarTexto(termoBusca.trim());

  const unidadesFiltradas = unidades.filter((unidade) => {
    const passaFiltro =
      filtroAtivo === 'todas'
        ? true
        : filtroAtivo === 'livres'
          ? unidade.horarios.some((horario) => horario.disponivel)
          : filtroAtivo === 'campanha'
            ? unidade.atendeCampanha
            : filtroAtivo === 'urbana'
              ? unidade.area === 'urbana'
              : unidade.area === 'distrito' || unidade.area === 'rural';

    if (!passaFiltro) {
      return false;
    }

    if (!termoNormalizado) {
      return true;
    }

    const textoPesquisavel = normalizarTexto(
      `${unidade.nome} ${unidade.nomeLocal} ${unidade.regiaoLabel} ${unidade.endereco}`,
    );

    return textoPesquisavel.includes(termoNormalizado);
  });

  const alternarHorarios = (id: string) => {
    setHorariosAbertosIds((anteriores) =>
      anteriores.includes(id)
        ? anteriores.filter((item) => item !== id)
        : [...anteriores, id],
    );
  };

  const limparFiltros = () => {
    setTermoBusca('');
    setFiltroAtivo('todas');
  };

  return (
    <section
      id="unidades"
      className={styles.section}
      aria-labelledby="titulo-unidades"
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.overline}>Postos de saúde de Tacaratu</p>
          <h2 id="titulo-unidades" className={styles.title}>
            Encontre um posto de saúde (UBS) perto de você
          </h2>
          <p className={styles.subtitle}>
            Consulte os postos e veja os horários disponíveis sem precisar criar
            conta.
          </p>
        </div>

        <div className={styles.controls}>
          <div className={styles.searchGroup}>
            <label htmlFor="busca-unidades" className={styles.searchLabel}>
              Buscar por nome do posto ou região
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
                type="search"
                className={styles.searchInput}
                value={termoBusca}
                onChange={(evento) => setTermoBusca(evento.target.value)}
                placeholder="Ex.: Sede, Distrito ou Zona rural"
              />
            </div>
          </div>

          <div
            className={styles.filterGroup}
            role="group"
            aria-label="Filtrar postos de saúde"
          >
            {OPCOES_FILTRO.map((opcao) => {
              const ativo = filtroAtivo === opcao.id;

              return (
                <button
                  key={opcao.id}
                  type="button"
                  aria-pressed={ativo}
                  className={`${styles.filterButton} ${ativo ? styles.filterButtonActive : ''}`.trim()}
                  onClick={() => setFiltroAtivo(opcao.id)}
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
                  <span>{opcao.rotulo}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className={styles.resultCount} role="status" aria-live="polite">
          {unidadesFiltradas.length === 1
            ? '1 posto encontrado'
            : `${unidadesFiltradas.length} postos encontrados`}
        </p>

        {unidadesFiltradas.length === 0 ? (
          <div className={styles.emptyState}>
            <h3 className={styles.emptyTitle}>Nenhum posto encontrado</h3>
            <p className={styles.emptyText}>
              Tente outro termo na busca ou limpe os filtros para ver todos os
              postos.
            </p>
            <Button variant="outline" onClick={limparFiltros}>
              Limpar filtros
            </Button>
          </div>
        ) : (
          <ul className={styles.unitGrid}>
            {unidadesFiltradas.map((unidade) => {
              const totalVagas = unidade.horarios.filter(
                (horario) => horario.disponivel,
              ).length;
              const temVagas = totalVagas > 0;
              const horariosAbertos = horariosAbertosIds.includes(unidade.id);
              const listaHorariosId = `horarios-${unidade.id}`;

              return (
                <li key={unidade.id} className={styles.unitListItem}>
                  <article className={styles.unitCard}>
                    <h3 className={styles.unitName}>{unidade.nomeLocal}</h3>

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
                        {unidade.regiaoLabel} • {unidade.endereco}
                      </span>
                    </p>

                    <div className={styles.summaryBlock}>
                      <p
                        className={
                          temVagas
                            ? styles.availabilityAvailable
                            : styles.availabilityUnavailable
                        }
                      >
                        <svg
                          className={styles.summaryIcon}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          {temVagas ? (
                            <polyline points="20 6 9 17 4 12" />
                          ) : (
                            <>
                              <circle cx="12" cy="12" r="9" />
                              <line x1="8" y1="8" x2="16" y2="16" />
                            </>
                          )}
                        </svg>
                        <span>
                          {temVagas
                            ? totalVagas === 1
                              ? '1 horário disponível'
                              : `${totalVagas} horários disponíveis`
                            : 'Sem vagas no momento'}
                        </span>
                      </p>

                      {unidade.atendeCampanha && (
                        <p className={styles.campaignNote}>
                          Atende campanha de pressão alta e diabetes
                        </p>
                      )}
                    </div>

                    {horariosAbertos && (
                      <ul
                        id={listaHorariosId}
                        className={styles.scheduleList}
                        aria-label={`Horários em ${unidade.nome}`}
                      >
                        {unidade.horarios.map((horario) => (
                          <li key={horario.id} className={styles.scheduleItem}>
                            <p className={styles.scheduleSpecialty}>
                              {horario.especialidade}
                            </p>

                            <div className={styles.scheduleMeta}>
                              <span className={styles.scheduleTime}>
                                {horario.data} • {horario.hora}
                              </span>

                              <span
                                className={
                                  horario.disponivel
                                    ? styles.statusAvailable
                                    : styles.statusUnavailable
                                }
                              >
                                <svg
                                  className={styles.statusIcon}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  aria-hidden="true"
                                >
                                  {horario.disponivel ? (
                                    <polyline points="20 6 9 17 4 12" />
                                  ) : (
                                    <>
                                      <circle cx="12" cy="12" r="9" />
                                      <line x1="8" y1="8" x2="16" y2="16" />
                                    </>
                                  )}
                                </svg>
                                <span>
                                  {horario.disponivel
                                    ? 'Disponível'
                                    : 'Sem vagas'}
                                </span>
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className={styles.cardFooter}>
                      {temVagas && (
                        <Button
                          variant="primary"
                          fullWidth
                          onClick={() => onSelecionarUnidade(unidade)}
                          ariaLabel={`Marcar consulta em ${unidade.nome}`}
                        >
                          Marcar neste posto
                        </Button>
                      )}

                      <button
                        type="button"
                        className={styles.toggleSchedules}
                        aria-expanded={horariosAbertos}
                        aria-controls={listaHorariosId}
                        onClick={() => alternarHorarios(unidade.id)}
                      >
                        <span>
                          {horariosAbertos
                            ? 'Ocultar horários'
                            : 'Ver horários'}
                        </span>
                        <svg
                          className={`${styles.chevronIcon} ${horariosAbertos ? styles.chevronOpen : ''}`.trim()}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}

        {/* Espaço previsto para futura integração de mapa com localização oficial das UBS */}
        <div className={styles.footnote}>
          <p className={styles.footnoteLine}>
            Mapa com a localização dos postos disponível em breve.
          </p>
          <p className={styles.footnoteLine}>
            Os nomes, endereços e horários mostrados nesta prévia são exemplos
            de teste.
          </p>
        </div>
      </div>
    </section>
  );
}
