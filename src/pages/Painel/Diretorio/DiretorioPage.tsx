import { useEffect, useState } from 'react';
import { Alert } from '../../../components/Alert/Alert';
import { Badge } from '../../../components/Badge/Badge';
import { Button } from '../../../components/Button/Button';
import { ButtonLink } from '../../../components/Button/ButtonLink';
import { EmptyState } from '../../../components/EmptyState/EmptyState';
import { TextField } from '../../../components/Form/TextField';
import { Icon } from '../../../components/Icon/Icon';
import { PageHeader } from '../../../components/PageHeader/PageHeader';
import { Skeleton } from '../../../components/Skeleton/Skeleton';
import { usePermissao } from '../../../hooks/useAuth';
import { useConsulta } from '../../../hooks/useConsulta';
import { useTituloPagina } from '../../../hooks/useTituloPagina';
import { hoje } from '../../Agenda/consulta';
import { navegar, useRota } from '../../../routes/navegacao';
import { listarUnidadesDiretorio } from '../../../services/diretorioService';
import { formatarDataHora } from '../../../utils/datas';
import { avisosVigentes, filtrarDiretorio } from '../../../utils/diretorio';
import { plural } from '../../../utils/texto';
import styles from './Diretorio.module.css';

/**
 * T-20 — Gestão do diretório: unidades, serviços, horários, avisos e
 * responsável pela informação (RF-035 a RF-039).
 */
export function DiretorioPage() {
  useTituloPagina('Diretório de unidades');
  const podeEditar = usePermissao('diretorio', 'editar');
  const consulta = useConsulta('diretorio', listarUnidadesDiretorio);
  const location = useRota();
  const [busca, setBusca] = useState('');

  const [mensagem] = useState<string | undefined>(
    (location.estado as { mensagem?: string } | null)?.mensagem,
  );
  // Limpa a mensagem do histórico para não reaparecer ao recarregar a página.
  useEffect(() => {
    if (location.estado)
      navegar(`${location.pathname}${location.search}`, { substituir: true });
  }, [location.estado, location.pathname, location.search]);

  const dia = hoje();
  const unidades = filtrarDiretorio(consulta.dados ?? [], {
    busca,
    servico: '',
    localidade: '',
  });

  return (
    <div className={styles.page}>
      <PageHeader
        sobretitulo="Tela T-20"
        titulo="Diretório de unidades"
        descricao="Endereço, horários, serviços, canais oficiais e avisos de cada unidade. O que você salva aparece no diretório público."
        acoes={
          podeEditar && (
            <ButtonLink href="/painel/diretorio/nova">
              <Icon nome="mais" tamanho="sm" />
              Cadastrar unidade
            </ButtonLink>
          )
        }
      />

      {mensagem && (
        <Alert tom="sucesso" anuncio="educado">
          {mensagem}
        </Alert>
      )}

      {consulta.erro ? (
        <Alert
          tom="erro"
          titulo="Não foi possível carregar o diretório"
          acoes={
            <Button variant="outline" onClick={consulta.recarregar}>
              Tentar de novo
            </Button>
          }
        >
          Verifique a conexão e tente de novo.
        </Alert>
      ) : consulta.carregando && !consulta.dados ? (
        <Skeleton cartoes={3} rotulo="Carregando as unidades" />
      ) : (
        <>
          <div className={styles.busca}>
            <TextField
              id="busca-diretorio"
              label="Buscar unidade"
              type="search"
              value={busca}
              onChange={setBusca}
              dica="Nome, serviço, bairro ou localidade."
              iconeInicial={<Icon nome="buscar" tamanho="sm" />}
              autoComplete="off"
            />
          </div>
          <p className={styles.contagem} role="status">
            {plural(
              unidades.length,
              'unidade encontrada',
              'unidades encontradas',
            )}
          </p>

          {unidades.length === 0 ? (
            <EmptyState
              nivelTitulo="h2"
              icone="predio"
              titulo="Nenhuma unidade encontrada"
              descricao="Tente outro nome ou limpe a busca."
              acao={
                busca && (
                  <Button variant="outline" onClick={() => setBusca('')}>
                    Limpar busca
                  </Button>
                )
              }
            />
          ) : (
            <ul className={styles.lista}>
              {unidades.map((u) => {
                const vigentes = avisosVigentes(u, dia);
                return (
                  <li key={u.id} className={styles.item}>
                    <div className={styles.itemTexto}>
                      <h2 className={styles.itemNome}>{u.nome}</h2>
                      <p className={styles.itemLocal}>
                        {[u.bairro, u.localidade].filter(Boolean).join(' • ')}
                      </p>
                      <div className={styles.selos}>
                        {vigentes.length > 0 ? (
                          <Badge tom="aviso" icone="alerta">
                            {plural(
                              vigentes.length,
                              'aviso em vigor',
                              'avisos em vigor',
                            )}
                          </Badge>
                        ) : (
                          <Badge tom="neutro" estilo="contorno">
                            Sem avisos em vigor
                          </Badge>
                        )}
                        <Badge tom="info" estilo="contorno">
                          {plural(u.servicos.length, 'serviço', 'serviços')}
                        </Badge>
                      </div>
                      <p className={styles.itemMeta}>
                        Atualizado em {formatarDataHora(u.atualizadoEm)} por{' '}
                        {u.responsavel}
                      </p>
                    </div>
                    <ButtonLink
                      href={`/painel/diretorio/${encodeURIComponent(u.id)}`}
                      variant="outline"
                    >
                      {podeEditar ? 'Editar' : 'Ver'}
                      <span className="sr-only"> {u.nome}</span>
                    </ButtonLink>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
