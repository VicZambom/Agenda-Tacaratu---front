import { Button } from '../../components/Button/Button';
import { useRef, useState } from 'react';
import type { Catalogo, Consulta, Opcao } from './consulta';
import {
  dataValida,
  hoje,
  inicial,
  modalidades,
  resumo,
  somarDias,
} from './consulta';
import { Icone } from './Icone';
import styles from './Filtros.module.css';

interface FiltrosProps {
  consulta: Consulta;
  catalogo: Catalogo;
  alterar: (c: Consulta) => void;
}
export function Filtros({ consulta: c, catalogo: cat, alterar }: FiltrosProps) {
  const [edicao, editar] = useState<{ origem: string; texto: string } | null>(
    null,
  );
  const seletorData = useRef<HTMLInputElement>(null);
  const [incompleta, setIncompleta] = useState(false);
  const erro = incompleta || c.data === 'invalida';
  const valor =
    edicao?.origem === c.data
      ? edicao.texto
      : dataValida(c.data)
        ? c.data.split('-').reverse().join('/')
        : '';
  function aplicarData(data: string) {
    editar(null);
    setIncompleta(false);
    mudar(data ? { data } : { data: '', modo: 'lista', periodo: 'dia' });
  }
  function digitar(texto: string) {
    if (!texto || dataValida(texto)) {
      aplicarData(texto);
      return;
    }
    const numeros = texto.replace(/[^0-9]/g, '').slice(0, 8);
    const partes = [
      numeros.slice(0, 2),
      numeros.slice(2, 4),
      numeros.slice(4),
    ].filter(Boolean);
    const data = partes.toReversed().join('-');
    if (dataValida(data)) {
      aplicarData(data);
      return;
    }
    editar({ origem: c.data, texto: partes.join('/') });
    setIncompleta(numeros.length === 8);
  }

  const calendario = c.modo === 'calendario';
  const descricao = resumo(c, cat);
  const semana = c.periodo === 'semana';
  function mudar(delta: Partial<Consulta>) {
    if (delta.data !== undefined) {
      editar(null);
      setIncompleta(false);
    }
    alterar({ ...c, ...delta, pagina: 1 });
  }
  function seletor(
    chave: 'unidade' | 'especialidade' | 'modalidade' | 'bairro',
    label: string,
    opcoes: Opcao[],
  ) {
    return (
      <div>
        <label htmlFor={chave}>{label}</label>
        <select
          id={chave}
          disabled={!opcoes.length}
          aria-describedby={
            chave === 'modalidade' ? 'ajuda-modalidade' : undefined
          }
          value={c[chave]}
          onChange={(e) => mudar({ [chave]: e.target.value })}
        >
          <option value="">
            {!opcoes.length
              ? 'Indisponível'
              : chave === 'modalidade'
                ? 'Qualquer local'
                : chave === 'bairro'
                  ? 'Todos'
                  : 'Todas'}
          </option>
          {opcoes.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nome}
            </option>
          ))}
        </select>
      </div>
    );
  }
  const referencia = dataValida(c.data) ? c.data : hoje();
  const avancar = (sentido: number) =>
    somarDias(referencia, sentido * (semana ? 7 : 1));
  return (
    <>
      <div className={styles.titulo}>
        <h1 tabIndex={-1}>Agenda de serviços</h1>
        <div
          role="group"
          aria-label="Visualização"
          className={styles.segmentos}
        >
          <Button
            variant={!calendario ? 'primary' : 'outline'}
            aria-pressed={!calendario}
            onClick={() => mudar({ modo: 'lista' })}
          >
            <Icone nome="lista" />
            Lista
          </Button>
          <Button
            variant={calendario ? 'primary' : 'outline'}
            aria-pressed={calendario}
            onClick={() =>
              mudar({ modo: 'calendario', data: c.data || hoje() })
            }
          >
            <Icone nome="agenda" />
            Calendário
          </Button>
        </div>
      </div>
      <div className={styles.chamada}>
        <p>Escolha uma data ou uma unidade para ver os horários e as vagas.</p>
        <a href="/#unidades">
          <Icone nome="local" />
          Onde posso ser atendido?
        </a>
      </div>
      <section className={styles.painel} aria-labelledby="filtros">
        <div className={styles.linha}>
          <h2 id="filtros">
            <Icone nome="filtro" />
            Filtros
          </h2>
          <Button
            variant="outline"
            onClick={() => {
              setIncompleta(false);
              editar(null);
              alterar(inicial);
              document.getElementById('data')?.focus();
            }}
          >
            Limpar filtros
          </Button>
        </div>
        <div className={styles.campos}>
          <div>
            <label htmlFor="data">{semana ? 'Data da semana' : 'Data'}</label>

            <div className={styles.data}>
              <input
                type="text"
                id="data"
                maxLength={10}
                inputMode="numeric"
                placeholder="dd/mm/aaaa"
                autoComplete="off"
                value={valor}
                aria-invalid={erro}
                aria-describedby={
                  erro ? 'formato-data erro-data' : 'formato-data'
                }
                onChange={(e) => digitar(e.currentTarget.value)}
                onBlur={() => setIncompleta(!!edicao?.texto)}
              />
              <span className="sr-only" id="formato-data">
                Dia, mês e ano com quatro dígitos
              </span>
              {'showPicker' in HTMLInputElement.prototype && (
                <>
                  <input
                    className={styles.seletorNativo}
                    type="date"
                    tabIndex={-1}
                    aria-hidden="true"
                    ref={seletorData}
                    min="1000-01-01"
                    max="9999-12-31"
                    value={dataValida(c.data) ? c.data : ''}
                    onChange={(e) => aplicarData(e.currentTarget.value)}
                  />
                  <Button
                    variant="outline"
                    ariaLabel="Escolher data no calendário"
                    onClick={() => {
                      try {
                        seletorData.current?.showPicker();
                      } catch {
                        document.getElementById('data')?.focus();
                      }
                    }}
                  >
                    <Icone nome="agenda" />
                  </Button>
                </>
              )}
            </div>
            {erro && (
              <p id="erro-data" role="alert">
                Confira o dia, o mês e o ano. Use o formato dd/mm/aaaa.
              </p>
            )}
          </div>
          {seletor('unidade', 'Unidade de saúde', cat.unidades)}
          {seletor('especialidade', 'Especialidade', cat.especialidades)}
          {seletor('modalidade', 'Onde será o atendimento?', modalidades)}
          {cat.bairros?.length
            ? seletor('bairro', 'Bairro do atendimento', cat.bairros)
            : null}
        </div>
        <p id="ajuda-modalidade" className={styles.ajuda}>
          No <strong>atendimento na comunidade</strong>, a equipe vai até o
          local indicado na agenda. Confira o endereço antes de sair.
        </p>
        {descricao && <p className={styles.resumo}>{descricao}</p>}
      </section>
      {(calendario || semana || c.data) && (
        <div className={styles.periodo}>
          <div className={styles.segmentos} role="group" aria-label="Período">
            <Button
              variant={!semana ? 'primary' : 'outline'}
              aria-pressed={!semana}
              onClick={() => mudar({ periodo: 'dia', data: referencia })}
            >
              Dia
            </Button>
            <Button
              variant={semana ? 'primary' : 'outline'}
              aria-pressed={semana}
              onClick={() => mudar({ periodo: 'semana', data: referencia })}
            >
              Semana
            </Button>
          </div>
          <div className={styles.grupo}>
            <Button
              variant="outline"
              disabled={!dataValida(avancar(-1))}
              ariaLabel={semana ? 'Semana anterior' : 'Dia anterior'}
              onClick={() => mudar({ data: avancar(-1) })}
            >
              <Icone nome="voltar" />
            </Button>
            <Button variant="outline" onClick={() => mudar({ data: hoje() })}>
              Hoje
            </Button>
            <Button
              variant="outline"
              disabled={!dataValida(avancar(1))}
              ariaLabel={semana ? 'Próxima semana' : 'Próximo dia'}
              onClick={() => mudar({ data: avancar(1) })}
            >
              <Icone nome="ir" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
