import { ButtonLink } from '../../components/Button/ButtonLink';
import { Icon } from '../../components/Icon/Icon';
import { TIPOS_AVISO } from '../../constants/diretorio';
import type { UnidadeDiretorio } from '../../types/diretorio';
import { linkDoCanal } from '../../utils/canais';
import { formatarDataHora } from '../../utils/datas';
import {
  avisosVigentes,
  type FiltroDiretorio,
  periodoAviso,
} from '../../utils/diretorio';
import { caminho, inicial } from '../Agenda/consulta';
import { guardarRetorno } from './busca';
import { Canal } from './Canal';
import pagina from './Diretorio.module.css';
import styles from './CartaoUnidade.module.css';

interface CartaoUnidadeProps {
  unidade: UnidadeDiretorio;
  dia: string;
  filtros: FiltroDiretorio;
}

export function CartaoUnidade({ unidade, dia, filtros }: CartaoUnidadeProps) {
  const avisos = avisosVigentes(unidade, dia);
  const numero = unidade.telefone?.trim() || '';
  const telefone = linkDoCanal('telefone', numero);
  const idTitulo = `unidade-${encodeURIComponent(unidade.id)}`;
  return (
    <article className={styles.cartao} aria-labelledby={idTitulo}>
      <h3 id={idTitulo} className={styles.nome}>
        {unidade.nome}
      </h3>

      {avisos.length > 0 && (
        <ul className={styles.avisos} aria-label="Avisos em vigor">
          {avisos.map((aviso) => (
            <li key={aviso.id} className={styles.aviso}>
              <Icon nome={TIPOS_AVISO[aviso.tipo].icone} />
              <div>
                <strong>
                  {TIPOS_AVISO[aviso.tipo].rotulo} {periodoAviso(aviso)}
                </strong>
                <p>{aviso.descricao}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <dl className={styles.dados}>
        <div>
          <dt>
            <Icon nome="local" tamanho="sm" /> Endereço
          </dt>
          <dd>
            {[
              unidade.endereco?.trim() || 'Endereço não informado',
              unidade.bairro,
            ]
              .filter(Boolean)
              .join(', ')}
            <br />
            {unidade.pontoReferencia?.trim()
              ? `Referência: ${unidade.pontoReferencia}`
              : 'Ponto de referência não informado.'}
          </dd>
        </div>
        <div>
          <dt>
            <Icon nome="relogio" tamanho="sm" /> Horário
          </dt>
          <dd>
            {unidade.horarioFuncionamento?.trim() || 'Horário não informado.'}
          </dd>
        </div>
        <div>
          <dt>
            <Icon nome="telefone" tamanho="sm" /> Telefone
          </dt>
          <dd>
            {telefone ? (
              <a href={telefone}>{numero}</a>
            ) : (
              numero || 'Telefone não informado.'
            )}
          </dd>
        </div>
        <div>
          <dt>
            <Icon nome="lista" tamanho="sm" /> Serviços
          </dt>
          <dd>
            {unidade.servicos.length ? (
              <ul className={styles.servicos}>
                {unidade.servicos.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            ) : (
              'Serviços não informados.'
            )}
          </dd>
        </div>
        {unidade.canais.length > 0 && (
          <div>
            <dt>
              <Icon nome="mensagem" tamanho="sm" /> Outros canais
            </dt>
            <dd>
              <ul className={pagina.canais}>
                {unidade.canais.map((canal) => (
                  <li key={canal.id}>
                    <Canal canal={canal} />
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      <div className={styles.rota}>
        <h4>Como chegar</h4>
        <p>
          {unidade.rotaDescritiva?.trim() ||
            'O caminho até a unidade ainda não foi informado.'}
        </p>
      </div>

      <div className={styles.rodape}>
        <p className={styles.atualizacao}>
          Informação atualizada em {formatarDataHora(unidade.atualizadoEm)} por{' '}
          {unidade.responsavel}.
        </p>
        <ButtonLink
          id={`agenda-${idTitulo}`}
          variant="outline"
          href={caminho({ ...inicial, unidade: unidade.id })}
          className={pagina.semImpressao}
          onClick={(e) => {
            if (
              !e.ctrlKey &&
              !e.metaKey &&
              !e.shiftKey &&
              !e.altKey &&
              e.button === 0
            )
              guardarRetorno(filtros, e.currentTarget.id);
          }}
        >
          Ver agenda<span className="sr-only"> de {unidade.nome}</span>
        </ButtonLink>
      </div>
    </article>
  );
}
