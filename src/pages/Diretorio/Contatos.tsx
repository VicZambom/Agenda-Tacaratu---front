import {
  FINALIDADES_CONTATO,
  horarioAtendimento,
} from '../../constants/institucional';
import type {
  ConfiguracaoInstitucional,
  FinalidadeContato,
} from '../../types/institucional';
import { linkDoCanal } from '../../utils/canais';
import { Canal } from './Canal';
import pagina from './Diretorio.module.css';
import styles from './Contatos.module.css';

interface ContatosProps {
  institucional: ConfiguracaoInstitucional;
}

const ORDEM_FINALIDADES: FinalidadeContato[] = [
  'atendimento',
  'ouvidoria',
  'denuncia',
];

/** RF-040 — Contatos institucionais e canais de ouvidoria e de denúncia. */
export function Contatos({ institucional }: ContatosProps) {
  const { orgao, contatos } = institucional;
  const telefone = linkDoCanal('telefone', orgao.telefone);
  return (
    <section
      id="contatos"
      tabIndex={-1}
      className={styles.contatos}
      aria-labelledby="titulo-contatos"
    >
      <h2 id="titulo-contatos">Contatos, ouvidoria e denúncia</h2>
      <div className={styles.contatosGrade}>
        <div className={styles.contatoBloco}>
          <h3>{orgao.nome}</h3>
          <address>
            {orgao.endereco}
            <br />
            {orgao.diasAtendimento}, das {horarioAtendimento(orgao)}
            <br />
            Telefone:{' '}
            {telefone ? (
              <a href={telefone}>{orgao.telefone}</a>
            ) : (
              orgao.telefone
            )}
            <br />
            E-mail: <a href={`mailto:${orgao.email}`}>{orgao.email}</a>
          </address>
        </div>
        {ORDEM_FINALIDADES.map((finalidade) => {
          const lista = contatos.filter((c) => c.finalidade === finalidade);
          if (lista.length === 0) return null;
          return (
            <div key={finalidade} className={styles.contatoBloco}>
              <h3>{FINALIDADES_CONTATO[finalidade].rotulo}</h3>
              <p className={pagina.dica}>
                {FINALIDADES_CONTATO[finalidade].descricao}
              </p>
              <ul className={pagina.canais}>
                {lista.map((contato) => (
                  <li key={contato.id}>
                    <Canal canal={contato} rotulo={contato.rotulo} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
