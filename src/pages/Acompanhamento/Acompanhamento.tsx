import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Icon } from '../../components/Icon/Icon';
import { MINUTOS_ATE_ENCERRAR } from '../../constants/pedidos';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import type {
  ConsultaPedido,
  ConsultarPedido,
  PedidoAcompanhamento,
} from '../../types/pedidos';
import styles from './Acompanhamento.module.css';
import { DetalhePedido } from './DetalhePedido';
import { FormularioConsulta } from './FormularioConsulta';

export interface AcompanhamentoProps {
  /**
   * Busca o pedido. Na produção: POST /api/pedidos/consulta com
   * { protocolo, digitos } no corpo (nunca na URL). O servidor deve limitar
   * as tentativas por IP e por protocolo. Sem ela, a tela avisa que o
   * acompanhamento está indisponível.
   */
  consultar?: ConsultarPedido;
}

/**
 * T-25 — Acompanhamento do pedido de agendamento (RF-093 / RF-096 /
 * RNF-LGPD-14). O pedido só aparece para quem tem o protocolo e o final do
 * telefone; nada fica no endereço da página nem salvo no aparelho, e a
 * tela esconde o pedido depois de alguns minutos sem uso.
 */
export function Acompanhamento({ consultar }: AcompanhamentoProps) {
  useTituloPagina('Acompanhar pedido de agendamento');
  const [pedido, setPedido] = useState<PedidoAcompanhamento | null>(null);
  const [aviso, setAviso] = useState<string>();
  const [falhaServico, setFalhaServico] = useState(false);
  const refTitulo = useRef<HTMLHeadingElement>(null);
  const refProtocolo = useRef<HTMLInputElement>(null);

  const encerrar = useCallback((mensagem: string) => {
    setPedido(null);
    setAviso(mensagem);
    window.setTimeout(() => refProtocolo.current?.focus(), 0);
  }, []);

  // Ao abrir o pedido, leva o foco ao protocolo (leitor de tela anuncia).
  useEffect(() => {
    if (pedido) refTitulo.current?.focus();
  }, [pedido]);

  // Esconde o pedido depois de um tempo sem uso (aparelho compartilhado).
  useEffect(() => {
    if (!pedido) return;
    let id = 0;
    const reiniciar = () => {
      window.clearTimeout(id);
      id = window.setTimeout(
        () =>
          encerrar(
            `A consulta foi encerrada depois de ${MINUTOS_ATE_ENCERRAR} minutos sem uso, para proteger seus dados. Digite de novo para ver o pedido.`,
          ),
        MINUTOS_ATE_ENCERRAR * 60_000,
      );
    };
    reiniciar();
    const eventos = ['pointerdown', 'keydown', 'scroll'] as const;
    eventos.forEach((e) => window.addEventListener(e, reiniciar));
    return () => {
      window.clearTimeout(id);
      eventos.forEach((e) => window.removeEventListener(e, reiniciar));
    };
  }, [pedido, encerrar]);

  const buscar = async (consulta: ConsultaPedido) => {
    setAviso(undefined);
    setFalhaServico(false);
    if (!consultar) {
      setFalhaServico(true);
      return true;
    }
    try {
      const resultado = await consultar(consulta);
      if (resultado.estado === 'encontrado') {
        setPedido(resultado.pedido);
        return true;
      }
      if (resultado.estado === 'indisponivel') {
        setFalhaServico(true);
        return true;
      }
      return false;
    } catch {
      setFalhaServico(true);
      return true;
    }
  };

  return (
    <div className={styles.pagina}>
      <nav aria-label="Você está em" className={styles.trilha}>
        <a href="/">Início</a>
        <Icon nome="seta-baixo" className={styles.separador} />
        <span aria-current="page">Acompanhar pedido</span>
      </nav>

      <div className={styles.topo}>
        <p className={styles.sobretitulo}>Pedido de agendamento</p>
        <h1>Acompanhar meu pedido</h1>
        <p className={styles.introducao}>
          Veja se a unidade já respondeu, o prazo de resposta e o que fazer
          agora.
        </p>
      </div>

      {falhaServico && (
        <Alert
          tom="aviso"
          anuncio="assertivo"
          titulo="O acompanhamento está indisponível no momento"
        >
          Tente de novo mais tarde ou fale com a unidade de saúde.{' '}
          <a href="/unidades#contatos">Ver contatos das unidades</a>
        </Alert>
      )}

      {pedido ? (
        <DetalhePedido
          pedido={pedido}
          refTitulo={refTitulo}
          onEncerrar={() =>
            encerrar('Consulta encerrada. Os dados do pedido saíram da tela.')
          }
        />
      ) : (
        <FormularioConsulta
          onConsultar={buscar}
          aviso={aviso}
          refProtocolo={refProtocolo}
        />
      )}
    </div>
  );
}
