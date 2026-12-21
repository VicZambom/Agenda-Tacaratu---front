import styles from './Agenda.module.css';
import {
  useEffect,
  useLayoutEffect,
  useState,
  useMemo,
  type MouseEvent,
} from 'react';
import { Button } from '../../components/Button/Button';
import type { Catalogo, Consulta, Leitura, Falha } from './consulta';
import { atualizacao, caminho, leituraValida, lerConsulta } from './consulta';
import { Detalhe } from './Detalhe';
import { Resultados } from './Resultados';
import { Filtros } from './Filtros';
import { Icone } from './Icone';

export interface AgendaProps {
  catalogo: Catalogo;
  leitura: Leitura;
  chave?: string;
  onConsultar?: (selecao: {
    chave: string;
    consulta: Consulta;
    id: string | undefined;
    signal: AbortSignal;
  }) => Promise<Leitura>;
}
const falhas: Record<Falha, string> = {
  negado: 'A consulta pública não foi autorizada pelo serviço.',
  proibido: 'O serviço bloqueou o acesso público à agenda.',
  tempo: 'O serviço demorou para responder.',
  invalido: 'Não foi possível conferir os dados da agenda.',
  indisponivel: 'As informações da agenda estão indisponíveis no momento.',
  removido:
    'Atendimento não encontrado. Volte à agenda para ver outros horários.',
};
// A chave acompanha a coleção fornecida. Não exibir uma resposta de outra consulta.
function useLeitura(atual: string, leitura: Leitura, chave?: string): Leitura {
  const [ultima, guardar] = useState<{
    chave: string;
    leitura: Leitura;
  } | null>(null);
  if (ultima && ultima.chave !== atual && chave !== atual) guardar(null);
  if (chave && chave !== atual)
    return ultima?.chave === atual ? ultima.leitura : { estado: 'carregando' };
  if (chave === atual && ultima?.leitura !== leitura)
    guardar({ chave, leitura });
  return leitura;
}
function rota() {
  const partes = location.pathname.replace(/\/$/, '').split('/');
  const id = partes[2];
  return {
    id,
    busca: location.search,
    retorno: history.state?.retorno as { id: string; y: number } | undefined,
  };
}
function simples(e: MouseEvent<HTMLAnchorElement>) {
  return !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && e.button === 0;
}
export function Agenda({ catalogo, leitura, chave, onConsultar }: AgendaProps) {
  const [{ id, busca, retorno }, navegar] = useState(rota);
  const consulta = useMemo(
    () => lerConsulta(busca, catalogo),
    [busca, catalogo],
  );
  const lista = caminho(consulta);
  const atual = caminho(consulta, id);
  const externa = useLeitura(atual, leitura, chave);
  const [versao, atualizar] = useState(0);
  const pedido = useMemo(
    () => ({ chave: atual, consulta, id, versao, onConsultar }),
    [atual, consulta, id, versao, onConsultar],
  );
  const [resposta, receber] = useState<{
    pedido: typeof pedido;
    leitura: Leitura;
  }>();
  const recebida: Leitura =
    consulta.data === 'invalida'
      ? { estado: 'pronto', itens: [] }
      : !onConsultar
        ? externa
        : resposta?.pedido === pedido
          ? resposta.leitura
          : { estado: 'carregando' };
  const dados: Leitura =
    recebida.estado === 'pronto' && !leituraValida(recebida.itens)
      ? { estado: 'invalido' }
      : recebida;
  const itens = dados.estado === 'pronto' ? dados.itens : [];
  const item = itens.find((i) => i.id === id);
  const copia = dados.estado === 'pronto' ? dados.copiaEm : undefined;
  const ocupado = dados.estado === 'carregando';
  const erro =
    dados.estado === 'pronto'
      ? id && !item
        ? 'removido'
        : null
      : dados.estado === 'carregando'
        ? null
        : dados.estado;
  const titulo = id
    ? item?.servico || 'Detalhes do atendimento'
    : 'Agenda de serviços';
  useEffect(() => {
    document.title = `${titulo} • Agenda Tacaratu`;
  }, [titulo]);
  useEffect(() => {
    const anterior = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    function voltar() {
      navegar(rota());
    }
    window.addEventListener('popstate', voltar);
    return () => {
      window.removeEventListener('popstate', voltar);
      history.scrollRestoration = anterior;
    };
  }, []);
  useEffect(() => {
    if (!onConsultar) return;
    const revalidar = () => atualizar((v) => v + 1);
    window.addEventListener('online', revalidar);
    return () => window.removeEventListener('online', revalidar);
  }, [onConsultar]);
  useEffect(() => {
    if (!pedido.onConsultar || pedido.consulta.data === 'invalida') return;
    const controle = new AbortController();
    const { signal } = controle;
    const { chave, consulta, id, onConsultar: buscar } = pedido;
    async function carregar() {
      try {
        const resultado = await buscar({ chave, consulta, id, signal });
        if (!signal.aborted) receber({ pedido, leitura: resultado });
      } catch {
        if (!signal.aborted)
          receber({ pedido, leitura: { estado: 'indisponivel' } });
      }
    }
    void carregar();
    return () => controle.abort();
  }, [pedido]);
  useLayoutEffect(() => {
    if (ocupado || !retorno || id) return;
    const link = document.getElementById('item-' + retorno.id);
    if (link) {
      window.scrollTo({ top: retorno.y, behavior: 'instant' });
      link.focus({ preventScroll: true });
      const rect = link.getBoundingClientRect();
      if (
        rect.top < (document.querySelector('header')?.offsetHeight ?? 0) ||
        rect.bottom > innerHeight
      )
        link.scrollIntoView({ block: 'center', behavior: 'instant' });
    } else document.querySelector<HTMLElement>('main h1')?.focus();
  }, [retorno, id, ocupado]);
  useLayoutEffect(() => {
    if (!id) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document
      .querySelector<HTMLElement>('main h1')
      ?.focus({ preventScroll: true });
  }, [id, ocupado]);
  function alterar(c: Consulta) {
    history.replaceState(null, '', caminho(c));
    navegar(rota());
  }
  function abrir(e: MouseEvent<HTMLAnchorElement>, codigo: string) {
    if (!simples(e)) return;
    e.preventDefault();
    history.replaceState(
      { retorno: { id: codigo, y: window.scrollY } },
      '',
      lista,
    );
    history.pushState({ origem: lista }, '', e.currentTarget.href);
    navegar(rota());
  }
  function voltar(e: MouseEvent<HTMLAnchorElement>) {
    if (simples(e) && history.state?.origem === lista) {
      e.preventDefault();
      history.back();
    }
  }
  function repetir() {
    if (onConsultar) atualizar((v) => v + 1);
    else location.reload();
  }
  return (
    <div className={styles.agenda}>
      <nav className={styles.trilha} aria-label="Trilha de navegação">
        <a href="/">Início</a>
        <Icone nome="ir" />
        {id ? (
          <>
            <a href={lista} onClick={voltar}>
              Agenda de serviços
            </a>
            <Icone nome="ir" />
            <span aria-current="page">{titulo}</span>
          </>
        ) : (
          <span aria-current="page">Agenda de serviços</span>
        )}
      </nav>
      {!id ? (
        <Filtros consulta={consulta} catalogo={catalogo} alterar={alterar} />
      ) : (
        !item && <h1 tabIndex={-1}>{titulo}</h1>
      )}
      {onConsultar && consulta.data !== 'invalida' && !erro && (
        <div className={styles.atualizar}>
          <Button variant="outline" onClick={repetir} disabled={ocupado}>
            Atualizar vagas
          </Button>
        </div>
      )}
      {copia && (
        <p role="status" className={styles.alerta}>
          Cópia de {atualizacao(copia)} • Somente leitura. A situação das vagas
          pode ter mudado.
        </p>
      )}
      {ocupado && <p role="status">Atualizando a agenda…</p>}
      {retorno && !ocupado && !itens.some((i) => i.id === retorno.id) && (
        <p role="status">O atendimento anterior não está mais nesta lista.</p>
      )}
      <div aria-busy={ocupado}>
        {erro ? (
          <div className={styles.aviso} role="status">
            <Icone nome="info" circulo />
            <div>
              <h2>{falhas[erro]}</h2>
              {erro !== 'removido' && (
                <>
                  <p>
                    Tente novamente mais tarde. Você pode consultar a agenda sem
                    criar uma conta.
                  </p>
                  <Button variant="outline" onClick={repetir}>
                    Tentar novamente
                  </Button>
                </>
              )}
            </div>
          </div>
        ) : (
          !ocupado &&
          (item ? (
            <Detalhe item={item} catalogo={catalogo} somenteLeitura={!!copia} />
          ) : (
            <Resultados
              consulta={consulta}
              catalogo={catalogo}
              itens={itens}
              alterar={alterar}
              abrir={abrir}
            />
          ))
        )}
      </div>
      {id && (
        <a className={styles.voltar} href={lista} onClick={voltar}>
          <Icone nome="voltar" />
          Voltar à agenda
        </a>
      )}
    </div>
  );
}
