import { ButtonLink } from '../Button/ButtonLink';
import styles from './SchedulingSteps.module.css';
const passosAgendamento = [
  {
    numero: '1',
    titulo: 'Consulte a agenda',
    descricao:
      'Escolha uma data, unidade, especialidade ou modalidade. Você pode combinar os filtros sem criar uma conta.',
  },
  {
    numero: '2',
    titulo: 'Confira os detalhes',
    descricao:
      'Verifique o local, o público atendido, os documentos e a situação das vagas.',
  },
  {
    numero: '3',
    titulo: 'Use o canal oficial',
    descricao:
      'Siga as instruções do serviço. A consulta ao portal não reserva uma vaga.',
  },
];
export function SchedulingSteps() {
  return (
    <section
      id="agendamento"
      tabIndex={-1}
      className={styles.section}
      aria-labelledby="titulo-como-agendar"
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.overline}>Passo a passo</p>
          <h2 id="titulo-como-agendar" className={styles.title}>
            Como solicitar atendimento
          </h2>
          <p className={styles.subtitle}>
            Veja o que fazer antes de se deslocar até a unidade.
          </p>
        </div>

        <ol className={styles.stepList}>
          {passosAgendamento.map((passo) => (
            <li key={passo.numero} className={styles.stepCard}>
              <span className={styles.stepNumber} aria-hidden="true">
                {passo.numero}
              </span>
              <h3 className={styles.stepTitle}>{passo.titulo}</h3>
              <p className={styles.stepDescription}>{passo.descricao}</p>
            </li>
          ))}
        </ol>
        <div className={styles.callout}>
          <div className={styles.calloutText}>
            <h3 className={styles.calloutTitle}>
              Posso marcar consulta pelo site com e-mail ou conta Gov.br?
            </h3>
            <p className={styles.calloutDescription}>
              A marcação por e-mail ou conta Gov.br ainda não está disponível.
              Consulte a agenda sem entrar e veja como solicitar o atendimento.
            </p>
          </div>
          <div className={styles.calloutActions}>
            <ButtonLink href="/agenda">Ver horários e orientações</ButtonLink>
            <ButtonLink variant="secondary" href="#unidades">
              Encontrar uma unidade
            </ButtonLink>
          </div>
        </div>
        <p className={styles.inPersonNote}>
          <strong>Já fez um pedido?</strong>{' '}
          <a href="/acompanhar">Acompanhe pelo número do protocolo</a>.
        </p>
        <p className={styles.inPersonNote}>
          <strong>Prefere marcar pessoalmente?</strong> Se tiver dificuldade com
          o site ou estiver sem internet, vá direto ao posto de saúde (UBS) da
          sua região.
        </p>
      </div>
    </section>
  );
}
