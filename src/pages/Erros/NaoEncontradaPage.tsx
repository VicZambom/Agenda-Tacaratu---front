import { ButtonLink } from '../../components/Button/ButtonLink';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { useTituloPagina } from '../../hooks/useTituloPagina';
import styles from './NaoEncontradaPage.module.css';

/** Página 404 da área pública. */
export function NaoEncontradaPage() {
  useTituloPagina('Página não encontrada');
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Página não encontrada</h1>
      <EmptyState
        icone="buscar"
        titulo="Não achamos este endereço"
        descricao="O link pode estar errado ou a página mudou de lugar."
        acao={<ButtonLink href="/">Voltar para o início</ButtonLink>}
      />
    </div>
  );
}
