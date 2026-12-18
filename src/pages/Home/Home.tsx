import { useState } from 'react';
import { Button } from '../../components/Button/Button';
import { unidadesSaudeMock } from '../../services/mockData';
import styles from './Home.module.css';

/**
 * Tela inicial mínima de referência da Plataforma Tacaratu.
 * Serve como modelo de HTML semântico, uso de CSS Modules, estado simples
 * e renderização de listas com .map() e key única.
 */
export function Home() {
  const [somenteDisponiveis, setSomenteDisponiveis] = useState(false);

  const unidadesVisiveis = somenteDisponiveis
    ? unidadesSaudeMock.filter((unidade) =>
        unidade.horarios.some((horario) => horario.disponivel),
      )
    : unidadesSaudeMock;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.container}>
          <p className={styles.overline}>Saúde Pública • Tacaratu — PE</p>
          <h1 className={styles.title}>Plataforma de Agendamento de Saúde</h1>
          <p className={styles.subtitle}>
            Consulte as Unidades Básicas de Saúde (UBS) do município e acompanhe
            os horários disponíveis para atendimento.
          </p>

          <div className={styles.actions}>
            <Button
              variant="primary"
              onClick={() => setSomenteDisponiveis(true)}
              ariaLabel="Filtrar unidades com horários livres"
            >
              Ver apenas com horários livres
            </Button>

            <Button
              variant="secondary"
              onClick={() => setSomenteDisponiveis(false)}
              ariaLabel="Mostrar todas as unidades de exemplo"
            >
              Mostrar todas as unidades
            </Button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.container} aria-labelledby="titulo-unidades">
          <div className={styles.sectionHeader}>
            <h2 id="titulo-unidades" className={styles.sectionTitle}>
              Unidades de Saúde (dados de exemplo)
            </h2>
            <p className={styles.notice} role="status" aria-live="polite">
              {somenteDisponiveis
                ? `Exibindo ${unidadesVisiveis.length} unidade(s) fictícia(s) com horário livre.`
                : `Exibindo todas as ${unidadesVisiveis.length} unidades fictícias de exemplo.`}
            </p>
          </div>

          <ul className={styles.unitList}>
            {unidadesVisiveis.map((unidade) => (
              <li key={unidade.id} className={styles.unitCard}>
                <div className={styles.unitHeader}>
                  <h3 className={styles.unitName}>{unidade.nome}</h3>
                  <span className={styles.localityBadge}>
                    {unidade.localidade}
                  </span>
                </div>

                <p className={styles.unitAddress}>{unidade.endereco}</p>

                <ul
                  className={styles.scheduleList}
                  aria-label={`Horários de exemplo da ${unidade.nome}`}
                >
                  {unidade.horarios.map((horario) => (
                    <li key={horario.id} className={styles.scheduleItem}>
                      <div>
                        <p className={styles.scheduleSpecialty}>
                          {horario.especialidade}
                        </p>
                        <p className={styles.scheduleTime}>
                          {horario.data} às {horario.hora}
                        </p>
                      </div>

                      <span
                        className={
                          horario.disponivel
                            ? styles.statusAvailable
                            : styles.statusUnavailable
                        }
                      >
                        {horario.disponivel ? 'Disponível' : 'Esgotado'}
                      </span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <p className={styles.footerText}>
            Protótipo inicial — dados fictícios para desenvolvimento. Os tokens
            visuais em <code>src/styles/tokens.css</code> seguem o{' '}
            <code>Design System.pdf</code>.
          </p>
        </div>
      </footer>
    </div>
  );
}
