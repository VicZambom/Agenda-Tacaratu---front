import type { MetodoAcesso } from '../../types';
import { Button } from '../Button/Button';
import styles from './SchedulingSteps.module.css';

export interface SchedulingStepsProps {
  onAbrirAcesso: (metodo?: MetodoAcesso) => void;
}

const passosAgendamento = [
  {
    numero: '1',
    titulo: 'Veja os postos sem cadastro',
    descricao:
      'Confira a campanha do mês e procure o posto de saúde (UBS) mais perto de você sem precisar criar conta.',
  },
  {
    numero: '2',
    titulo: 'Entre com e-mail ou Gov.br',
    descricao:
      'Para marcar consulta pelo site, você precisa entrar ou criar uma conta usando seu e-mail ou sua conta Gov.br.',
  },
  {
    numero: '3',
    titulo: 'Escolha o dia e o horário',
    descricao:
      'Escolha o atendimento disponível no seu posto e confira os detalhes da sua consulta.',
  },
];

/**
 * Seção explicativa em 3 passos simples sobre como marcar consulta pelo site
 * e a opção de atendimento presencial direto no posto de saúde (UBS).
 */
export function SchedulingSteps({ onAbrirAcesso }: SchedulingStepsProps) {
  return (
    <section
      id="agendamento"
      className={styles.section}
      aria-labelledby="titulo-como-agendar"
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <p className={styles.overline}>Passo a passo</p>
          <h2 id="titulo-como-agendar" className={styles.title}>
            Como marcar sua consulta
          </h2>
          <p className={styles.subtitle}>
            Um caminho simples para ver os postos de saúde e marcar seu
            atendimento em Tacaratu.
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
              Para marcar consulta pelo site, use seu e-mail ou conta Gov.br.
            </h3>
            <p className={styles.calloutDescription}>
              Ver os postos de saúde e as informações da campanha é sempre
              livre. A conta serve apenas para confirmar quem vai ser atendido.
            </p>
          </div>

          <div className={styles.calloutActions}>
            <Button variant="primary" onClick={() => onAbrirAcesso('email')}>
              Entrar ou criar conta com e-mail
            </Button>
            <Button variant="secondary" onClick={() => onAbrirAcesso('govbr')}>
              Entrar com conta Gov.br
            </Button>
          </div>
        </div>

        <p className={styles.inPersonNote}>
          <strong>Prefere marcar pessoalmente?</strong> Se tiver dificuldade com
          o site ou estiver sem internet, vá direto ao posto de saúde (UBS) da
          sua região.
        </p>
      </div>
    </section>
  );
}
