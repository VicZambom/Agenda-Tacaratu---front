import { Button } from '../../components/Button/Button';
import { ButtonLink } from '../../components/Button/ButtonLink';
import { useState, type MouseEvent } from 'react';
import type { Catalogo, Consulta, Lancamento } from './consulta';
import {
  atualizacao,
  caminho,
  dataLonga,
  filtrar,
  intervalo,
  modalidades,
  nome,
  porPagina,
  resumo,
} from './consulta';
import { Icone } from './Icone';
import { Situacao } from './Situacao';

import styles from './Resultados.module.css';
interface ResultadosProps {
  consulta: Consulta;
  catalogo: Catalogo;
  itens: Lancamento[];
  alterar: (c: Consulta) => void;
  abrir: (e: MouseEvent<HTMLAnchorElement>, id: string) => void;
}
export function Resultados({
  consulta: c,
  catalogo: cat,
  itens,
  alterar,
  abrir,
}: ResultadosProps) {
  const [falha, setFalha] = useState(false);
  const todos = filtrar(itens, c);
  const calendario = c.modo === 'calendario';
  const paginas = Math.ceil(todos.length / porPagina);
  const pagina = Math.min(paginas, c.pagina) || 1;
  const visiveis = calendario
    ? todos
    : todos.slice((pagina - 1) * porPagina, pagina * porPagina);
  const dias = calendario
    ? intervalo(c)
    : [...new Set(visiveis.map((i) => i.data))];
  function paginar(numero: number) {
    alterar({ ...c, pagina: numero });
    document.getElementById('resultados')?.focus();
  }
  function imprimir() {
    try {
      setFalha(false);
      window.print();
    } catch {
      setFalha(true);
    }
  }
  return (
    <>
      <section aria-labelledby="resultados" className={styles.resultados}>
        <div className={styles.linha}>
          <h2 tabIndex={-1} id="resultados">
            <span role="status" aria-live="polite" aria-atomic="true">
              {todos.length === 1
                ? '1 atendimento'
                : `${todos.length} atendimentos`}
            </span>
          </h2>
          {!!todos.length && (
            <Button variant="outline" onClick={imprimir}>
              <Icone nome="impressora" />
              Imprimir ou salvar em PDF
            </Button>
          )}
        </div>
        {falha && (
          <p role="alert">
            Não foi possível abrir a impressão. Tente novamente em outro
            navegador.
          </p>
        )}
        {!todos.length && (
          <div className={styles.aviso}>
            <Icone nome="agenda" />
            <div>
              <h3>Nenhum atendimento encontrado</h3>
              <p>
                Escolha outra data ou limpe os filtros para ampliar a consulta.
              </p>
            </div>
          </div>
        )}
        {calendario && dias.length > 1 && (
          <div
            className={styles.semana}
            role="group"
            aria-label="Escolher dia da semana"
          >
            {dias.map((d) => {
              const quantidade = todos.filter((i) => i.data === d).length;
              return (
                <Button
                  variant={d === c.data ? 'primary' : 'outline'}
                  key={d}
                  aria-pressed={d === c.data}
                  onClick={() =>
                    alterar({ ...c, data: d, periodo: 'dia', pagina: 1 })
                  }
                >
                  <span aria-hidden="true">{dataLonga(d).slice(0, 3)}</span>
                  <strong aria-hidden="true">{d.slice(-2)}</strong>
                  <span className="sr-only">{dataLonga(d)}, </span>
                  <span>
                    {quantidade === 1 ? '1 horário' : `${quantidade} horários`}
                  </span>
                </Button>
              );
            })}
          </div>
        )}
        {dias.map((d) => {
          const grupo = visiveis.filter((i) => i.data === d);
          if (!grupo.length) return null;
          return (
            <section
              key={d}
              aria-labelledby={`dia-${d}`}
              className={calendario ? styles.dia : styles.lista}
            >
              <h3 id={`dia-${d}`}>
                <time dateTime={d}>{dataLonga(d)}</time>
              </h3>
              <ul>
                {grupo.map((i) => {
                  const unidade =
                    nome(cat.unidades, i.unidadeId) || 'Unidade não informada';
                  return (
                    <li key={i.id}>
                      <article>
                        <div className={styles.cabecalhoItem}>
                          <time dateTime={i.data + 'T' + i.inicio}>
                            <Icone nome="agenda" />
                            {i.data.split('-').reverse().join('/')} às{' '}
                            {i.inicio}
                          </time>
                          <h4>{i.servico}</h4>
                        </div>
                        <div className={styles.corpoItem}>
                          <div className={styles.servico}>
                            <p className={styles.estadoItem}>
                              <span>Situação</span>
                              <Situacao valor={i.situacao} />
                            </p>
                            <p>
                              <strong>{nome(modalidades, i.modalidade)}</strong>
                            </p>
                            <p className={styles.endereco}>
                              <Icone nome="local" />
                              {i.local}
                            </p>
                            <p>
                              {i.modalidade === 'volante'
                                ? 'Equipe responsável'
                                : 'Unidade'}{' '}
                              • {unidade}
                            </p>
                            <p>
                              Especialidade •{' '}
                              {nome(cat.especialidades, i.especialidadeId) ||
                                'Não informada'}
                            </p>
                          </div>
                          <div className={styles.acoes}>
                            <ButtonLink
                              id={`item-${i.id}`}
                              href={caminho(c, i.id)}
                              onClick={(e) => abrir(e, i.id)}
                            >
                              Ver detalhes
                              <span className="sr-only">
                                {' '}
                                de {i.servico}, {unidade}, {i.local},{' '}
                                {dataLonga(d)} às {i.inicio}
                              </span>
                              <Icone nome="ir" />
                            </ButtonLink>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {!calendario && paginas > 1 && (
          <nav className={styles.grupo} aria-label="Páginas de atendimentos">
            <Button
              variant="outline"
              disabled={pagina === 1}
              onClick={() => paginar(pagina - 1)}
            >
              Anterior
            </Button>
            <span>
              Página {pagina} de {paginas}
            </span>
            <Button
              variant="outline"
              disabled={pagina === paginas}
              onClick={() => paginar(pagina + 1)}
            >
              Próxima
            </Button>
          </nav>
        )}
      </section>
      {!!todos.length && (
        <section
          id="grade-impressao"
          aria-label="Versão para impressão"
          className={styles.impressao}
        >
          <p className={styles.impressaoTitulo}>
            Agenda de serviços • Tacaratu – PE
          </p>
          <p>Secretaria Municipal de Saúde • COMPET Superior</p>
          <p>{resumo(c, cat) || 'Todos os atendimentos'}</p>
          <p>
            A consulta não garante vaga. Confirme a situação antes de se
            deslocar.
          </p>
          {todos.map((i) => (
            <article key={i.id}>
              <h2>
                {dataLonga(i.data)} • {i.inicio} • {i.servico}
              </h2>
              <p>
                {nome(cat.unidades, i.unidadeId)} •{' '}
                {nome(modalidades, i.modalidade)} • {i.local}
              </p>
              <p>
                <Situacao valor={i.situacao} /> • Atualização —{' '}
                {atualizacao(i.atualizadoEm)}
              </p>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
