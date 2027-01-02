import { useEffect, useRef, useState, type FormEvent, type Ref } from 'react';
import { Alert } from '../../components/Alert/Alert';
import { Button } from '../../components/Button/Button';
import { TextField } from '../../components/Form/TextField';
import { Icon } from '../../components/Icon/Icon';
import { LIMITE_TENTATIVAS, PAUSA_TENTATIVAS } from '../../constants/pedidos';
import type { ConsultaPedido } from '../../types/pedidos';
import { formatarContagem } from '../../utils/datas';
import { digitosValidos, protocoloValido } from '../../utils/pedidos';
import styles from './Acompanhamento.module.css';

interface FormularioConsultaProps {
  onConsultar: (consulta: ConsultaPedido) => Promise<boolean>;
  /** Mensagem vinda de fora, como "consulta encerrada". */
  aviso?: string;
  refProtocolo?: Ref<HTMLInputElement>;
}

type Erros = Partial<Record<'protocolo' | 'digitos', string>>;

/**
 * Busca do pedido por protocolo + 4 últimos dígitos do telefone.
 * Os dados ficam só na memória da tela: não vão para o endereço (URL),
 * para o histórico do navegador nem para o localStorage (RNF-LGPD-14).
 */
export function FormularioConsulta({
  onConsultar,
  aviso,
  refProtocolo,
}: FormularioConsultaProps) {
  const [protocolo, setProtocolo] = useState('');
  const [digitos, setDigitos] = useState('');
  const [erros, setErros] = useState<Erros>({});
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [falhas, setFalhas] = useState(0);
  const [pausaAte, setPausaAte] = useState<number | null>(null);
  const [agora, setAgora] = useState(() => Date.now());
  const refResumo = useRef<HTMLDivElement>(null);
  const refNaoEncontrado = useRef<HTMLDivElement>(null);

  const restante = pausaAte ? Math.ceil((pausaAte - agora) / 1000) : 0;
  const pausado = restante > 0;

  // Contagem regressiva da pausa depois de muitas tentativas erradas.
  useEffect(() => {
    if (!pausaAte) return;
    const id = window.setInterval(() => {
      const instante = Date.now();
      setAgora(instante);
      if (instante >= pausaAte) {
        setPausaAte(null);
        setFalhas(0);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [pausaAte]);

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (pausado || enviando) return;
    const novos: Erros = {};
    if (!protocoloValido(protocolo))
      novos.protocolo =
        'Digite o protocolo como aparece na confirmação, por exemplo TAC-2026-000123.';
    if (!digitosValidos(digitos))
      novos.digitos = 'Digite só os 4 últimos números do telefone.';
    setErros(novos);
    setNaoEncontrado(false);
    if (Object.keys(novos).length > 0) {
      window.setTimeout(() => refResumo.current?.focus(), 0);
      return;
    }
    setEnviando(true);
    const achou = await onConsultar({ protocolo, digitos });
    setEnviando(false);
    if (achou) return;
    const total = falhas + 1;
    setFalhas(total);
    setDigitos('');
    if (total >= LIMITE_TENTATIVAS) {
      const instante = Date.now();
      setAgora(instante);
      setPausaAte(instante + PAUSA_TENTATIVAS * 1000);
    }
    setNaoEncontrado(true);
    window.setTimeout(() => refNaoEncontrado.current?.focus(), 0);
  };

  const listaErros = Object.entries(erros);

  return (
    <div className={styles.consulta}>
      <form
        className={styles.cartao}
        onSubmit={enviar}
        noValidate
        aria-labelledby="titulo-consulta"
      >
        <h2 id="titulo-consulta" className={styles.cartaoTitulo}>
          Digite os dados do pedido
        </h2>

        {aviso && <Alert tom="info">{aviso}</Alert>}

        {listaErros.length > 0 && (
          <Alert
            ref={refResumo}
            tom="erro"
            titulo="Corrija os itens abaixo para continuar"
          >
            <ul>
              {listaErros.map(([campo, mensagem]) => (
                <li key={campo}>
                  <a href={`#pedido-${campo}`}>{mensagem}</a>
                </li>
              ))}
            </ul>
          </Alert>
        )}

        {naoEncontrado && (
          <Alert
            ref={refNaoEncontrado}
            tom={pausado ? 'aviso' : 'erro'}
            titulo={
              pausado
                ? 'Muitas tentativas. Aguarde para tentar de novo.'
                : 'Não encontramos um pedido com esses dados'
            }
          >
            {pausado ? (
              <>
                Por segurança, a consulta fica pausada por{' '}
                <span aria-live="off">{formatarContagem(restante)}</span>. Se
                precisar de ajuda agora, fale com a unidade de saúde.
              </>
            ) : (
              <>
                Confira o protocolo e os 4 últimos números do telefone que você
                informou no pedido.
                {falhas >= LIMITE_TENTATIVAS - 2 &&
                  ` Restam ${LIMITE_TENTATIVAS - falhas} tentativas antes de uma pausa.`}
              </>
            )}
          </Alert>
        )}

        <TextField
          id="pedido-protocolo"
          ref={refProtocolo}
          label="Protocolo"
          value={protocolo}
          onChange={setProtocolo}
          dica="Está na confirmação do pedido. Exemplo: TAC-2026-000123."
          erro={erros.protocolo}
          obrigatorio
          autoComplete="off"
          maxLength={20}
        />
        <TextField
          id="pedido-digitos"
          label="4 últimos números do telefone"
          value={digitos}
          onChange={(v) => {
            // Se colar o telefone inteiro, ficam os 4 últimos números.
            const numeros = v.replace(/\D/g, '');
            setDigitos(numeros.length > 4 ? numeros.slice(-4) : numeros);
          }}
          dica="Do telefone que você informou para receber o retorno."
          erro={erros.digitos}
          obrigatorio
          inputMode="numeric"
          autoComplete="off"
        />

        <div className={styles.acoesFormulario}>
          <Button
            type="submit"
            carregando={enviando}
            textoCarregando="Buscando"
            disabled={pausado}
            icone={<Icon nome="buscar" tamanho="sm" />}
          >
            Ver meu pedido
          </Button>
        </div>
      </form>

      <aside className={styles.ajuda} aria-labelledby="titulo-ajuda">
        <h2 id="titulo-ajuda" className={styles.cartaoTitulo}>
          Antes de começar
        </h2>
        <ul className={styles.listaAjuda}>
          <li>
            <Icon nome="documento" tamanho="sm" />
            <span>
              O <strong>protocolo</strong> aparece na tela de confirmação, logo
              depois de enviar o pedido.
            </span>
          </li>
          <li>
            <Icon nome="cadeado" tamanho="sm" />
            <span>
              Pedimos os 4 números do telefone para que só você veja o seu
              pedido. Não compartilhe o protocolo.
            </span>
          </li>
          <li>
            <Icon nome="escudo" tamanho="sm" />
            <span>
              Usamos esses dados só para encontrar o pedido. Nada fica salvo
              neste aparelho. Os pedidos são apagados em até 12 meses.
            </span>
          </li>
        </ul>
      </aside>
    </div>
  );
}
