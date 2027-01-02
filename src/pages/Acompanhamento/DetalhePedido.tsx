import type { Ref } from 'react';
import { Badge } from '../../components/Badge/Badge';
import { Button } from '../../components/Button/Button';
import { Icon } from '../../components/Icon/Icon';
import { CANAIS } from '../../constants/canais';
import {
  AGUARDANDO_RESPOSTA,
  CANAIS_RETORNO,
  SITUACOES_PEDIDO,
  TURNOS,
} from '../../constants/pedidos';
import type { CanalPublico, PedidoAcompanhamento } from '../../types/pedidos';
import { linkDoCanal } from '../../utils/canais';
import { formatarDataHora } from '../../utils/datas';
import { formatarProtocolo, tempoAtePrazo } from '../../utils/pedidos';
import { dataLonga } from '../Agenda/consulta';
import styles from './Acompanhamento.module.css';

interface DetalhePedidoProps {
  pedido: PedidoAcompanhamento;
  onEncerrar: () => void;
  refTitulo?: Ref<HTMLHeadingElement>;
}

function primeiraMaiuscula(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Contato que abre direto (ligar, WhatsApp, site) quando possível. */
function ContatoCanal({ canal }: { canal: CanalPublico }) {
  const def = CANAIS[canal.tipo];
  const href = linkDoCanal(canal.tipo, canal.valor);
  const externo = href?.startsWith('https://');
  return (
    <p className={styles.canal}>
      <Icon nome={def.icone} tamanho="sm" />
      <span>
        <span className={styles.canalTipo}>{def.rotulo}: </span>
        {href ? (
          <a
            href={href}
            {...(externo && { target: '_blank', rel: 'noopener noreferrer' })}
          >
            {canal.valor}
            {externo && <span className="sr-only"> (abre em nova aba)</span>}
          </a>
        ) : (
          canal.valor
        )}
      </span>
    </p>
  );
}

/**
 * Acompanhamento individual do pedido (T-25 — RF-093 / RF-095 / RF-096):
 * protocolo, situação, prazo, data da última atualização, resposta da
 * unidade, justificativa da recusa e canal de redirecionamento.
 */
export function DetalhePedido({
  pedido,
  onEncerrar,
  refTitulo,
}: DetalhePedidoProps) {
  const situacao = SITUACOES_PEDIDO[pedido.situacao];
  const aguardando = AGUARDANDO_RESPOSTA.includes(pedido.situacao);
  const preferencia = [
    pedido.preferencia.data &&
      primeiraMaiuscula(dataLonga(pedido.preferencia.data)),
    pedido.preferencia.turno && TURNOS[pedido.preferencia.turno],
  ]
    .filter(Boolean)
    .join(', no turno da ');
  const temResposta =
    pedido.resposta ||
    pedido.consulta ||
    pedido.justificativaRecusa ||
    pedido.redirecionamento;

  return (
    <div className={styles.detalhe}>
      <section className={styles.resumo} aria-labelledby="titulo-pedido">
        <div className={styles.resumoTopo}>
          <div className={styles.protocolo}>
            <p className={styles.rotuloPequeno}>Protocolo</p>
            <h2
              id="titulo-pedido"
              ref={refTitulo}
              tabIndex={-1}
              className={styles.numeroProtocolo}
            >
              <span className="sr-only">Pedido </span>
              {formatarProtocolo(pedido.protocolo)}
            </h2>
          </div>
          <Button
            variant="outline"
            onClick={onEncerrar}
            icone={<Icon nome="sair" tamanho="sm" />}
          >
            Encerrar consulta
          </Button>
        </div>

        <div className={styles.situacao}>
          <p className={styles.rotuloPequeno}>Situação atual</p>
          <Badge
            tom={situacao.tom}
            icone={situacao.icone}
            estilo={situacao.estilo}
          >
            {situacao.rotulo}
          </Badge>
          <p>{situacao.explicacao}</p>
        </div>

        <dl className={styles.fatos}>
          <div>
            <dt>Prazo de resposta da unidade</dt>
            <dd>
              {formatarDataHora(pedido.prazoResposta)}
              {aguardando && (
                <span className={styles.prazoRestante}>
                  {' '}
                  ({tempoAtePrazo(pedido.prazoResposta)})
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt>Última atualização</dt>
            <dd>{formatarDataHora(pedido.atualizadoEm)}</dd>
          </div>
        </dl>

        <p className={styles.lembrete}>
          <Icon nome="info" tamanho="sm" />
          <span>
            O pedido é um encaminhamento para a unidade e não garante vaga. A
            vaga só está garantida quando a situação for “Confirmado”.
          </span>
        </p>
      </section>

      <div className={styles.colunas}>
        <div className={styles.colunaPrincipal}>
          <section className={styles.cartao} aria-labelledby="titulo-resposta">
            <h2 id="titulo-resposta" className={styles.cartaoTitulo}>
              Resposta da unidade
            </h2>
            {!temResposta ? (
              <p className={styles.semResposta}>
                {aguardando
                  ? `A unidade ainda não respondeu. A resposta chega até ${formatarDataHora(pedido.prazoResposta)} por ${CANAIS_RETORNO[pedido.retorno.canal]} e aparece aqui.`
                  : 'A unidade não registrou resposta para este pedido.'}
              </p>
            ) : (
              <>
                {pedido.consulta && (
                  <div className={`${styles.destaque} ${styles.confirmado}`}>
                    <h3 className={styles.destaqueTitulo}>
                      <Icon nome="circulo-verificado" tamanho="sm" />
                      Atendimento confirmado
                    </h3>
                    <dl className={styles.dadosConsulta}>
                      <div>
                        <dt>Data</dt>
                        <dd>
                          {primeiraMaiuscula(dataLonga(pedido.consulta.data))}
                        </dd>
                      </div>
                      <div>
                        <dt>Horário</dt>
                        <dd>{pedido.consulta.horario}</dd>
                      </div>
                      <div>
                        <dt>Local</dt>
                        <dd>{pedido.consulta.local}</dd>
                      </div>
                    </dl>
                  </div>
                )}

                {pedido.justificativaRecusa && (
                  <div className={`${styles.destaque} ${styles.recusado}`}>
                    <h3 className={styles.destaqueTitulo}>
                      <Icon nome="circulo-x" tamanho="sm" />
                      Por que o pedido foi recusado
                    </h3>
                    <p>{pedido.justificativaRecusa}</p>
                  </div>
                )}

                {pedido.redirecionamento && (
                  <div className={`${styles.destaque} ${styles.redirecionado}`}>
                    <h3 className={styles.destaqueTitulo}>
                      <Icon nome="externo" tamanho="sm" />
                      Continue por este canal
                    </h3>
                    <ContatoCanal canal={pedido.redirecionamento} />
                    <p>{pedido.redirecionamento.orientacao}</p>
                  </div>
                )}

                {pedido.resposta && (
                  <figure className={styles.mensagem}>
                    <blockquote>
                      <p>{pedido.resposta.texto}</p>
                    </blockquote>
                    <figcaption>
                      {pedido.unidade.nome}, em{' '}
                      {formatarDataHora(pedido.resposta.em)}
                    </figcaption>
                  </figure>
                )}
              </>
            )}
          </section>

          <section className={styles.cartao} aria-labelledby="titulo-historico">
            <h2 id="titulo-historico" className={styles.cartaoTitulo}>
              Andamento do pedido
            </h2>
            <ol className={styles.linhaTempo}>
              {pedido.historico.map((evento, indice) => {
                const def = SITUACOES_PEDIDO[evento.situacao];
                const atual = indice === pedido.historico.length - 1;
                return (
                  <li
                    key={`${evento.situacao}-${evento.em}`}
                    className={atual ? styles.passoAtual : undefined}
                    aria-current={atual ? 'step' : undefined}
                  >
                    <Icon nome={def.icone} tamanho="sm" />
                    <span>
                      <strong>{def.rotulo}</strong>
                      {atual && (
                        <span className={styles.etiquetaAtual}> (agora)</span>
                      )}
                      <br />
                      <span className={styles.quando}>
                        {formatarDataHora(evento.em)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <div className={styles.colunaLateral}>
          <section className={styles.cartao} aria-labelledby="titulo-canal">
            <h2 id="titulo-canal" className={styles.cartaoTitulo}>
              Canal oficial da unidade
            </h2>
            <p className={styles.unidade}>
              <strong>{pedido.unidade.nome}</strong>
              <br />
              {pedido.unidade.endereco}
            </p>
            <ContatoCanal canal={pedido.canalOficial} />
            <p className={styles.dicaPequena}>
              Use este canal para tirar dúvidas ou desistir do pedido. Informe o
              protocolo.
            </p>
          </section>

          <section className={styles.cartao} aria-labelledby="titulo-dados">
            <h2 id="titulo-dados" className={styles.cartaoTitulo}>
              Dados do pedido
            </h2>
            <dl className={styles.dadosPedido}>
              <div>
                <dt>Enviado em</dt>
                <dd>{formatarDataHora(pedido.enviadoEm)}</dd>
              </div>
              <div>
                <dt>Especialidade</dt>
                <dd>{pedido.especialidade ?? 'Não informada'}</dd>
              </div>
              <div>
                <dt>Preferência</dt>
                <dd>{preferencia || 'Qualquer data e turno'}</dd>
              </div>
              <div>
                <dt>Retorno por</dt>
                <dd>
                  {CANAIS_RETORNO[pedido.retorno.canal]}{' '}
                  <span aria-hidden="true">
                    {pedido.retorno.contatoMascarado}
                  </span>
                  <span className="sr-only">
                    no telefone terminado em{' '}
                    {pedido.retorno.contatoMascarado.replace(/\D/g, '')}
                  </span>
                </dd>
              </div>
            </dl>
            <p className={styles.dicaPequena}>
              Por segurança, mostramos só o final do telefone.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
