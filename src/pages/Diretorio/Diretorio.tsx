import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button/Button';
import { ButtonLink } from '../../components/Button/ButtonLink';
import { SelectField } from '../../components/Form/SelectField';
import { TextField } from '../../components/Form/TextField';
import { Icon } from '../../components/Icon/Icon';
import { CANAIS } from '../../constants/canais';
import { TIPOS_AVISO } from '../../constants/diretorio';
import {
  FINALIDADES_CONTATO,
  horarioAtendimento,
  INSTITUCIONAL_PADRAO,
} from '../../constants/institucional';
import type { CanalOficial } from '../../types/canais';
import type { LeituraDiretorio, UnidadeDiretorio } from '../../types/diretorio';
import type {
  ConfiguracaoInstitucional,
  FinalidadeContato,
} from '../../types/institucional';
import { linkDoCanal } from '../../utils/canais';
import { formatarDataHora } from '../../utils/datas';
import {
  avisosVigentes,
  filtrarDiretorio,
  periodoAviso,
  valoresUnicos,
} from '../../utils/diretorio';
import { plural } from '../../utils/texto';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import { caminho, hoje, inicial } from '../Agenda/consulta';
import styles from './Diretorio.module.css';

export interface DiretorioProps {
  leitura: LeituraDiretorio;
  institucional?: ConfiguracaoInstitucional;
}

/**
 * T-08 — Diretório público de unidades (RF-035 a RF-041 / RF-086):
 * busca por nome, serviço e bairro; diretório visual por localidade com
 * ponto de referência e rota descritiva (sem mapa externo); avisos em
 * vigor; contatos de ouvidoria e denúncia; e versão para salvar em PDF.
 */
export function Diretorio({
  leitura,
  institucional = INSTITUCIONAL_PADRAO,
}: DiretorioProps) {
  useTituloPagina('Unidades de saúde');
  const [busca, setBusca] = useState('');
  const [servico, setServico] = useState('');
  const [localidade, setLocalidade] = useState('');
  const refBusca = useRef<HTMLInputElement>(null);

  // Links como /unidades#contatos: rola até a seção depois de desenhar.
  useEffect(() => {
    if (!location.hash) return;
    const alvo = document.getElementById(
      decodeURIComponent(location.hash.slice(1)),
    );
    alvo?.scrollIntoView();
    alvo?.focus({ preventScroll: true });
  }, []);

  const todas = leitura.estado === 'pronto' ? leitura.unidades : [];
  const filtradas = filtrarDiretorio(todas, { busca, servico, localidade });
  const localidades = valoresUnicos(filtradas.map((u) => u.localidade));
  const filtrando = Boolean(busca.trim() || servico || localidade);
  const dia = hoje();

  const limpar = () => {
    setBusca('');
    setServico('');
    setLocalidade('');
    refBusca.current?.focus();
  };

  return (
    <div className={styles.diretorio} id="diretorio-impressao">
      <nav
        aria-label="Você está em"
        className={`${styles.trilha} ${styles.semImpressao}`}
      >
        <a href="/">Início</a>
        <Icon nome="seta-baixo" className={styles.separador} />
        <span aria-current="page">Unidades de saúde</span>
      </nav>

      {/* div (e não header): a impressão esconde os <header> da página */}
      <div className={styles.topo}>
        <div>
          <p className={styles.sobretitulo}>Diretório de unidades</p>
          <h1>Unidades de saúde de Tacaratu</h1>
          <p className={styles.introducao}>
            Endereço, horário, serviços e contatos de cada unidade. Veja também
            como chegar sem precisar de mapa.
          </p>
        </div>
        {leitura.estado === 'pronto' && (
          <div className={`${styles.pdf} ${styles.semImpressao}`}>
            <Button
              variant="outline"
              icone={<Icon nome="imprimir" tamanho="sm" />}
              onClick={() => window.print()}
              aria-describedby="dica-pdf"
            >
              Salvar em PDF ou imprimir
            </Button>
            <p id="dica-pdf" className={styles.dica}>
              Na janela que abrir, escolha “Salvar como PDF” para guardar e ver
              sem internet.
            </p>
          </div>
        )}
      </div>

      {leitura.estado !== 'pronto' ? (
        <p className={styles.estado} role="status">
          {leitura.estado === 'carregando'
            ? 'Carregando as unidades…'
            : 'O diretório de unidades está indisponível no momento. Use os contatos abaixo.'}
        </p>
      ) : (
        <>
          <div
            role="search"
            aria-label="Buscar unidades"
            className={`${styles.filtros} ${styles.semImpressao}`}
          >
            <TextField
              id="diretorio-busca"
              ref={refBusca}
              label="Buscar"
              type="search"
              value={busca}
              onChange={setBusca}
              dica="Nome da unidade, serviço ou bairro."
              iconeInicial={<Icon nome="buscar" tamanho="sm" />}
              autoComplete="off"
            />
            <SelectField
              id="diretorio-servico"
              label="Serviço"
              value={servico}
              onChange={setServico}
              opcaoVazia="Todos os serviços"
              opcoes={valoresUnicos(todas.flatMap((u) => u.servicos)).map(
                (s) => ({ valor: s, rotulo: s }),
              )}
            />
            <SelectField
              id="diretorio-localidade"
              label="Localidade"
              value={localidade}
              onChange={setLocalidade}
              opcaoVazia="Todas as localidades"
              opcoes={valoresUnicos(todas.map((u) => u.localidade)).map(
                (l) => ({ valor: l, rotulo: l }),
              )}
            />
            {filtrando && (
              <div className={styles.limpar}>
                <Button variant="ghost" onClick={limpar}>
                  Limpar busca
                </Button>
              </div>
            )}
          </div>

          <p className={styles.contagem} role="status">
            {plural(
              filtradas.length,
              'unidade encontrada',
              'unidades encontradas',
            )}
          </p>

          {filtradas.length === 0 ? (
            <div className={styles.vazio}>
              <h2>Nenhuma unidade encontrada</h2>
              <p>Tente outro nome ou outro serviço, ou limpe a busca.</p>
            </div>
          ) : (
            localidades.map((nomeLocalidade) => (
              <section
                key={nomeLocalidade}
                className={styles.grupo}
                aria-labelledby={`local-${nomeLocalidade}`}
              >
                <h2
                  id={`local-${nomeLocalidade}`}
                  className={styles.grupoTitulo}
                >
                  <Icon nome="local" />
                  {nomeLocalidade}
                </h2>
                <ul className={styles.unidades}>
                  {filtradas
                    .filter((u) => u.localidade === nomeLocalidade)
                    .map((u) => (
                      <li key={u.id}>
                        <CartaoUnidade unidade={u} dia={dia} />
                      </li>
                    ))}
                </ul>
              </section>
            ))
          )}
        </>
      )}

      <Contatos institucional={institucional} />
    </div>
  );
}

function CartaoUnidade({
  unidade,
  dia,
}: {
  unidade: UnidadeDiretorio;
  dia: string;
}) {
  const avisos = avisosVigentes(unidade, dia);
  const telefone = linkDoCanal('telefone', unidade.telefone);
  const idTitulo = `unidade-${unidade.id}`;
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
            {[unidade.endereco, unidade.bairro].filter(Boolean).join(', ')}
            {unidade.pontoReferencia && (
              <>
                <br />
                Referência: {unidade.pontoReferencia}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>
            <Icon nome="relogio" tamanho="sm" /> Horário
          </dt>
          <dd>{unidade.horarioFuncionamento}</dd>
        </div>
        <div>
          <dt>
            <Icon nome="telefone" tamanho="sm" /> Telefone
          </dt>
          <dd>
            {telefone ? (
              <a href={telefone}>{unidade.telefone}</a>
            ) : (
              unidade.telefone
            )}
          </dd>
        </div>
        <div>
          <dt>
            <Icon nome="lista" tamanho="sm" /> Serviços
          </dt>
          <dd>
            <ul className={styles.servicos}>
              {unidade.servicos.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </dd>
        </div>
        {unidade.canais.length > 0 && (
          <div>
            <dt>
              <Icon nome="mensagem" tamanho="sm" /> Outros canais
            </dt>
            <dd>
              <ul className={styles.canais}>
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

      {unidade.rotaDescritiva && (
        <div className={styles.rota}>
          <h4>Como chegar</h4>
          <p>{unidade.rotaDescritiva}</p>
        </div>
      )}

      <div className={styles.rodape}>
        <p className={styles.atualizacao}>
          Informação atualizada em {formatarDataHora(unidade.atualizadoEm)} por{' '}
          {unidade.responsavel}.
        </p>
        <ButtonLink
          variant="outline"
          href={caminho({ ...inicial, unidade: unidade.id })}
          className={styles.semImpressao}
        >
          Ver agenda<span className="sr-only"> de {unidade.nome}</span>
        </ButtonLink>
      </div>
    </article>
  );
}

/** Canal com link (quando houver) e indicação de validação pela SMS. */
function Canal({ canal, rotulo }: { canal: CanalOficial; rotulo?: string }) {
  const href = linkDoCanal(canal.tipo, canal.valor);
  const nome = rotulo ?? CANAIS[canal.tipo].rotulo;
  const site = canal.tipo === 'portal' || canal.tipo === 'rede-social';
  return (
    <span className={styles.canal}>
      {site && href ? (
        <a href={href}>{nome}</a>
      ) : (
        <span>
          <strong>{nome}:</strong>{' '}
          {href ? <a href={href}>{canal.valor}</a> : canal.valor}
        </span>
      )}
      {canal.validadoSMS && (
        <span className={styles.validado}>
          <Icon nome="verificado" tamanho="sm" />
          Canal oficial confirmado pela Secretaria
        </span>
      )}
    </span>
  );
}

const ORDEM_FINALIDADES: FinalidadeContato[] = [
  'atendimento',
  'ouvidoria',
  'denuncia',
];

/** RF-040 — Contatos institucionais e canais de ouvidoria e de denúncia. */
function Contatos({
  institucional,
}: {
  institucional: ConfiguracaoInstitucional;
}) {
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
              <p className={styles.dica}>
                {FINALIDADES_CONTATO[finalidade].descricao}
              </p>
              <ul className={styles.canais}>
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
