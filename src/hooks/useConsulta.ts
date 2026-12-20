import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

interface EstadoConsulta<T> {
  chave: string;
  dados?: T;
  erro?: unknown;
}

/**
 * Busca dados assíncronos de forma segura:
 * - `chave` identifica a consulta (ex.: filtros serializados). Quando muda,
 *   uma nova busca começa e respostas antigas são ignoradas (sem "piscar"
 *   resultados de um filtro anterior que respondeu atrasado);
 * - mantém os últimos dados enquanto atualiza, para a tela não sumir;
 * - `recarregar` refaz a busca (botão "Tentar de novo").
 *
 * Quando o projeto crescer, esta função pode ser trocada por TanStack Query
 * sem mudar as telas.
 */
export function useConsulta<T>(chave: string, buscar: () => Promise<T>) {
  const refBuscar = useRef(buscar);
  useLayoutEffect(() => {
    refBuscar.current = buscar;
  });

  const [tentativa, setTentativa] = useState(0);
  const chaveCompleta = `${chave}#${tentativa}`;
  const [estado, setEstado] = useState<EstadoConsulta<T>>({ chave: '' });

  useEffect(() => {
    let ativo = true;
    refBuscar.current().then(
      (dados) => {
        if (ativo) setEstado({ chave: chaveCompleta, dados });
      },
      (erro: unknown) => {
        if (ativo)
          setEstado((anterior) => ({
            ...anterior,
            chave: chaveCompleta,
            erro,
          }));
      },
    );
    return () => {
      ativo = false;
    };
  }, [chaveCompleta]);

  const carregando = estado.chave !== chaveCompleta;
  const recarregar = useCallback(() => setTentativa((t) => t + 1), []);

  return {
    dados: estado.dados,
    erro: carregando ? undefined : estado.erro,
    carregando,
    recarregar,
  };
}
