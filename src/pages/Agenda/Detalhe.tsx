import { ButtonLink } from '../../components/Button/ButtonLink';
import type { Catalogo, Lancamento } from './consulta';
import { atualizacao, dataLonga, destino, modalidades, nome } from './consulta';
import { Icone } from './Icone';
import { Situacao } from './Situacao';
import styles from './Detalhe.module.css';

interface DetalheProps {
  item: Lancamento;
  catalogo: Catalogo;
  somenteLeitura: boolean;
}
export function Detalhe({ item, catalogo, somenteLeitura }: DetalheProps) {
  const canal = destino(item.canal);
  const unidade = nome(catalogo.unidades, item.unidadeId);
  const aberto = item.situacao === 'disponivel' && !somenteLeitura;
  const motivo =
    item.situacao === 'cancelado'
      ? 'O serviço foi cancelado.'
      : item.situacao === 'esgotado'
        ? 'As vagas deste horário se esgotaram.'
        : item.situacao === 'encerrado'
          ? 'Este atendimento já terminou.'
          : 'A disponibilidade precisa ser confirmada.';
  return (
    <>
      <div className={styles.titulo}>
        <h1 tabIndex={-1}>{item.servico}</h1>
        <Situacao valor={item.situacao} />
      </div>
      <p className={styles.intro}>
        {item.descricao?.trim() || 'Descrição não informada.'}
      </p>
      <div className={styles.detalhe}>
        <div className={styles.painel}>
          <h2>
            <Icone nome="agenda" />
            Quando e onde
          </h2>
          <p className={styles.quando}>
            <time dateTime={item.data}>{dataLonga(item.data)}</time> às{' '}
            {item.inicio}
          </p>
          <dl>
            <dt>Onde vai acontecer</dt>
            <dd>{item.local}</dd>
            <dt>Como será o atendimento?</dt>
            <dd>
              {nome(modalidades, item.modalidade)}.{' '}
              {item.modalidade === 'volante'
                ? 'Vá ao endereço indicado acima. A equipe estará lá.'
                : 'Vá à unidade de saúde indicada.'}
            </dd>
            <dt>Unidade responsável</dt>
            <dd>{unidade || 'Não informada'}</dd>
            <dt>Especialidade</dt>
            <dd>
              {nome(catalogo.especialidades, item.especialidadeId) ||
                'Não informada'}
            </dd>
            <dt>Capacidade total</dt>
            <dd>
              {item.capacidade == null
                ? 'Não informada'
                : item.capacidade === 1
                  ? '1 pessoa'
                  : `${item.capacidade} pessoas`}
            </dd>
          </dl>
          <p className={styles.nota}>
            Última atualização • {atualizacao(item.atualizadoEm)}
          </p>
        </div>
        <div className={styles.coluna}>
          <section>
            <h2>Quem pode participar</h2>
            <p>
              {item.publico?.trim() ||
                'Público não informado. Confirme com a unidade.'}
            </p>
          </section>
          <section>
            <h2>O que levar</h2>
            {item.documentos?.some((d) => d.trim()) ? (
              <ul>
                {Array.from(
                  new Set(item.documentos.filter((d) => d.trim())),
                ).map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            ) : (
              <p>Documentos não informados. Pergunte à unidade o que levar.</p>
            )}
            {item.documentos?.some((d) =>
              /documento (?:oficial )?com foto|carteira de identidade|\bCIN\b/i.test(
                d,
              ),
            ) && (
              <details className={styles.cin}>
                <summary>
                  Como reconhecer a Carteira de Identidade Nacional (CIN)?
                </summary>
                <figure>
                  <figcaption>Carteira de Identidade Nacional</figcaption>
                  <div className={styles.camposCin}>
                    <span className={styles.foto}>Foto</span>
                    <ol>
                      <li>Nome</li>
                      <li>Cadastro de Pessoas Físicas (CPF)</li>
                      <li>Data de nascimento</li>
                      <li>Validade</li>
                    </ol>
                  </div>
                  <p>
                    Confira a foto, seus dados e a validade no documento. O
                    formato pode variar.
                  </p>
                </figure>
                <a
                  rel="noreferrer"
                  href="https://www.gov.br/governodigital/pt-br/identidade/cin"
                >
                  Conheça a CIN no GOV.BR
                  <Icone nome="ir" />
                </a>
              </details>
            )}
          </section>
          <section className={styles.orientacao}>
            <h2>Como solicitar atendimento</h2>
            {!aberto ? (
              <p>
                {somenteLeitura
                  ? 'Consulte a agenda atualizada antes de solicitar atendimento.'
                  : motivo}
              </p>
            ) : !canal ? (
              <p>A unidade ainda não informou como pedir este atendimento.</p>
            ) : canal.href ? (
              <ButtonLink href={canal.href} rel="noreferrer">
                {canal.texto}
                <Icone nome="ir" />
              </ButtonLink>
            ) : (
              <p>Atendimento presencial • {canal.texto}</p>
            )}
            <p>Consultar a agenda não reserva nem garante uma vaga.</p>
          </section>
        </div>
      </div>
    </>
  );
}
