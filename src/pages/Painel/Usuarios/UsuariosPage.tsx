import { useEffect, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { Alert } from '../../../components/Alert/Alert';
import { Badge } from '../../../components/Badge/Badge';
import { SituacaoAcessoBadge } from '../../../components/Badge/SituacaoAcessoBadge';
import { Button } from '../../../components/Button/Button';
import { ButtonLink } from '../../../components/Button/ButtonLink';
import { EmptyState } from '../../../components/EmptyState/EmptyState';
import { SelectField } from '../../../components/Form/SelectField';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import { Pagination } from '../../../components/Pagination/Pagination';
import { Skeleton } from '../../../components/Skeleton/Skeleton';
import {
  ORDEM_PERFIS,
  PERFIS,
  permissoesIguaisAoPadrao,
  ROTULOS_SITUACAO_ACESSO,
} from '../../../constants/permissoes';
import { usePermissao } from '../../../hooks/useAuth';
import { useConsulta } from '../../../hooks/useConsulta';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import { useValorAtrasado } from '../../../hooks/useValorAtrasado';
import { listarOpcoesFiltro } from '../../../services/agendaService';
import { listarUsuarios } from '../../../services/usuariosService';
import type { PerfilUsuario, SituacaoAcesso } from '../../../types';
import { formatarDataHora } from '../../../utils/datas';
import { iniciais, plural } from '../../../utils/texto';
import styles from './Usuarios.module.css';

const POR_PAGINA = 8;

/**
 * T-21 — Usuários e perfis: lista com busca, filtros por perfil e situação
 * do acesso, e atalho para cadastrar (RF-003 / RF-063).
 */
export function UsuariosPage() {
  useTituloPagina('Usuários e perfis');
  const podeGerenciar = usePermissao('usuarios', 'gerenciar');
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [mensagem] = useState<string | undefined>(
    (location.state as { mensagem?: string } | null)?.mensagem,
  );
  // Limpa a mensagem do histórico para não reaparecer ao recarregar a página.
  useEffect(() => {
    if (location.state)
      navigate(`${location.pathname}${location.search}`, { replace: true });
  }, [location.state, location.pathname, location.search, navigate]);

  const [busca, setBusca] = useState(params.get('busca') ?? '');
  const buscaAtrasada = useValorAtrasado(busca.trim());
  const perfil = (params.get('perfil') as PerfilUsuario | null) ?? undefined;
  const situacao =
    (params.get('situacao') as SituacaoAcesso | null) ?? undefined;
  const pagina = Math.max(1, Number(params.get('pagina')) || 1);

  const atualizar = (mudancas: Record<string, string | undefined>) =>
    setParams(
      (anteriores) => {
        const novos = new URLSearchParams(anteriores);
        Object.entries(mudancas).forEach(([k, v]) =>
          v ? novos.set(k, v) : novos.delete(k),
        );
        return novos;
      },
      { replace: true },
    );

  // Leva o texto da busca para a URL quando a pessoa para de digitar.
  useEffect(() => {
    const atual =
      new URLSearchParams(window.location.search).get('busca') ?? '';
    if (atual === buscaAtrasada) return;
    setParams(
      (anteriores) => {
        const novos = new URLSearchParams(anteriores);
        if (buscaAtrasada) novos.set('busca', buscaAtrasada);
        else novos.delete('busca');
        novos.delete('pagina');
        return novos;
      },
      { replace: true },
    );
  }, [buscaAtrasada, setParams]);

  const filtros = {
    busca: params.get('busca') ?? undefined,
    perfil,
    situacao,
    pagina,
    porPagina: POR_PAGINA,
  };
  const consulta = useConsulta(JSON.stringify(filtros), () =>
    listarUsuarios(filtros),
  );
  const unidades = useConsulta('unidades', listarOpcoesFiltro);
  const nomeUnidade = (id?: string) =>
    id
      ? (unidades.dados?.unidades.find((u) => u.id === id)?.nome ?? '—')
      : 'Secretaria (todas)';

  const resultado = consulta.dados;
  const totalPaginas = resultado ? Math.ceil(resultado.total / POR_PAGINA) : 1;
  const temFiltros = Boolean(filtros.busca || perfil || situacao);

  return (
    <div className={styles.page}>
      <PageHeader
        sobretitulo="Administração"
        titulo="Usuários e perfis"
        descricao="Cadastre a equipe, defina o perfil de cada pessoa e acompanhe a situação do acesso."
        acoes={
          <>
            <ButtonLink
              to="/painel/usuarios/perfis"
              variant="outline"
              icone={<Icon nome="escudo" />}
            >
              Ver perfis e permissões
            </ButtonLink>
            {podeGerenciar && (
              <ButtonLink
                to="/painel/usuarios/novo"
                icone={<Icon nome="mais" />}
              >
                Cadastrar usuário
              </ButtonLink>
            )}
          </>
        }
      />

      {mensagem && (
        <Alert tom="sucesso" anuncio="educado">
          {mensagem}
        </Alert>
      )}

      <section
        className={styles.filters}
        aria-label="Buscar e filtrar usuários"
      >
        <TextField
          id="busca-usuarios"
          label="Buscar por nome ou e-mail"
          type="search"
          value={busca}
          onChange={setBusca}
          iconeInicial={<Icon nome="buscar" />}
        />
        <SelectField
          id="filtro-perfil"
          label="Perfil"
          value={perfil ?? ''}
          onChange={(v) => atualizar({ perfil: v, pagina: undefined })}
          opcaoVazia="Todos os perfis"
          opcoes={ORDEM_PERFIS.map((p) => ({
            valor: p,
            rotulo: PERFIS[p].rotulo,
          }))}
        />
        <SelectField
          id="filtro-situacao"
          label="Situação do acesso"
          value={situacao ?? ''}
          onChange={(v) => atualizar({ situacao: v, pagina: undefined })}
          opcaoVazia="Todas as situações"
          opcoes={(
            Object.keys(ROTULOS_SITUACAO_ACESSO) as SituacaoAcesso[]
          ).map((s) => ({
            valor: s,
            rotulo: ROTULOS_SITUACAO_ACESSO[s].rotulo,
          }))}
        />
      </section>

      <p className={styles.count} role="status" aria-live="polite">
        {consulta.carregando
          ? 'Buscando usuários…'
          : resultado
            ? plural(
                resultado.total,
                'usuário encontrado',
                'usuários encontrados',
              )
            : ''}
      </p>

      {!resultado && consulta.carregando ? (
        <Skeleton cartoes={3} rotulo="Carregando usuários" />
      ) : consulta.erro ? (
        <Alert
          tom="erro"
          anuncio="assertivo"
          titulo="Não foi possível carregar os usuários"
          acoes={
            <Button
              variant="outline"
              tamanho="sm"
              onClick={consulta.recarregar}
            >
              Tentar de novo
            </Button>
          }
        />
      ) : resultado && resultado.itens.length === 0 ? (
        <EmptyState
          icone="pessoas"
          titulo="Nenhum usuário encontrado"
          descricao={
            temFiltros
              ? 'Tente outro nome ou limpe os filtros.'
              : 'Cadastre a primeira pessoa da equipe.'
          }
          acao={
            temFiltros ? (
              <Button
                variant="outline"
                onClick={() => {
                  setBusca('');
                  setParams({}, { replace: true });
                }}
              >
                Limpar busca e filtros
              </Button>
            ) : undefined
          }
        />
      ) : resultado ? (
        <div
          className={consulta.carregando ? styles.updating : undefined}
          aria-busy={consulta.carregando}
        >
          <table className={styles.table}>
            <caption className="sr-only">
              Usuários do painel, página {pagina} de {totalPaginas}
            </caption>
            <thead>
              <tr>
                <th scope="col">Pessoa</th>
                <th scope="col">Perfil</th>
                <th scope="col">Unidade</th>
                <th scope="col">Situação</th>
                <th scope="col">Último acesso</th>
                <th scope="col">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {resultado.itens.map((u) => (
                <tr key={u.id}>
                  <th scope="row" className={styles.personCell}>
                    <span className={styles.avatar} aria-hidden="true">
                      {iniciais(u.nome)}
                    </span>
                    <span className={styles.personText}>
                      <span className={styles.personName}>{u.nome}</span>
                      <span className={styles.personEmail}>{u.email}</span>
                    </span>
                  </th>
                  <td data-rotulo="Perfil">
                    <span className={styles.stack}>
                      <span>{PERFIS[u.perfil].rotulo}</span>
                      {!permissoesIguaisAoPadrao(u.perfil, u.permissoes) && (
                        <Badge tom="aviso" icone="editar" estilo="tracejado">
                          Permissões personalizadas
                        </Badge>
                      )}
                      {PERFIS[u.perfil].exigeDoisFatores && (
                        <span className={styles.small}>
                          <Icon nome="escudo" tamanho="sm" />
                          {u.doisFatoresAtivo
                            ? 'Duas etapas ativa'
                            : 'Duas etapas pendente'}
                        </span>
                      )}
                    </span>
                  </td>
                  <td data-rotulo="Unidade">{nomeUnidade(u.unidadeId)}</td>
                  <td data-rotulo="Situação">
                    <SituacaoAcessoBadge situacao={u.situacao} />
                  </td>
                  <td data-rotulo="Último acesso">
                    {u.ultimoAcesso
                      ? formatarDataHora(u.ultimoAcesso)
                      : 'Nunca entrou'}
                  </td>
                  <td className={styles.actionsCell}>
                    <Link
                      to={`/painel/usuarios/${u.id}`}
                      className={styles.rowAction}
                    >
                      <Icon
                        nome={podeGerenciar ? 'editar' : 'olho'}
                        tamanho="sm"
                      />
                      {podeGerenciar ? 'Editar' : 'Ver'}
                      <span className="sr-only"> {u.nome}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Pagination
            pagina={pagina}
            totalPaginas={totalPaginas}
            onMudarPagina={(p) =>
              atualizar({ pagina: p === 1 ? undefined : String(p) })
            }
            rotulo="Páginas da lista de usuários"
          />
        </div>
      ) : null}
    </div>
  );
}
