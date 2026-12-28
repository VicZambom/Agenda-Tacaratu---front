import {
  horarioAtendimento,
  INSTITUCIONAL_PADRAO,
} from '../../constants/institucional';
import type { ConfiguracaoInstitucional } from '../../types/institucional';
import { linkDoCanal, urlSegura } from '../../utils/canais';
import { BrandLogo } from '../BrandLogo/BrandLogo';
import { Icon } from '../Icon/Icon';
import styles from './Footer.module.css';

interface FooterProps {
  /** Dados da Secretaria editados no painel (RF-075 / RF-084). */
  institucional?: ConfiguracaoInstitucional;
}

/**
 * Rodapé institucional em colunas: marca, navegação, contato da Secretaria
 * e canais oficiais. Usa a logo oficial com troca automática para fundos
 * escuros e mantém espaçamento seguro para o botão flutuante do VLibras.
 */
export function Footer({ institucional = INSTITUCIONAL_PADRAO }: FooterProps) {
  const { orgao, textos, contatos, links } = institucional;
  const telefone = linkDoCanal('telefone', orgao.telefone);
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.colunas}>
          <div className={styles.marca}>
            <BrandLogo variant="footer" surface="auto" />
            <p className={styles.description}>{textos.apresentacao}</p>
          </div>

          <nav aria-labelledby="rodape-navegacao" className={styles.coluna}>
            <h2 id="rodape-navegacao" className={styles.titulo}>
              Navegação
            </h2>
            <ul className={styles.lista}>
              <li>
                <a href="/agenda" className={styles.link}>
                  Agenda de serviços
                </a>
              </li>
              <li>
                <a href="/unidades" className={styles.link}>
                  Unidades de saúde
                </a>
              </li>
              <li>
                <a href="/#agendamento" className={styles.link}>
                  Como solicitar atendimento
                </a>
              </li>
              <li>
                <span className={styles.texto}>Serviços mais procurados</span>
              </li>
              <li>
                <a href="/unidades#contatos" className={styles.link}>
                  Canais de atendimento
                </a>
              </li>
              <li>
                <a href="/painel/entrar" className={styles.link}>
                  Acesso da equipe
                </a>
              </li>
            </ul>
          </nav>

          <section
            id="contato"
            tabIndex={-1}
            aria-labelledby="rodape-contato"
            className={styles.coluna}
          >
            <h2 id="rodape-contato" className={styles.titulo}>
              Ajuda e contato
            </h2>
            <address className={styles.endereco}>
              <p className={styles.orgaoNome}>{orgao.nome}</p>
              <ul className={styles.lista}>
                <li className={styles.item}>
                  <Icon nome="local" tamanho="sm" className={styles.icone} />
                  <span>{orgao.endereco}</span>
                </li>
                <li className={styles.item}>
                  <Icon nome="relogio" tamanho="sm" className={styles.icone} />
                  <span>
                    {orgao.diasAtendimento}, das {horarioAtendimento(orgao)}
                  </span>
                </li>
                <li className={styles.item}>
                  <Icon nome="telefone" tamanho="sm" className={styles.icone} />
                  {telefone ? (
                    <a className={styles.link} href={telefone}>
                      <span className="sr-only">Telefone: </span>
                      {orgao.telefone}
                    </a>
                  ) : (
                    <span>{orgao.telefone}</span>
                  )}
                </li>
                <li className={styles.item}>
                  <Icon nome="email" tamanho="sm" className={styles.icone} />
                  <a className={styles.link} href={`mailto:${orgao.email}`}>
                    <span className="sr-only">E-mail: </span>
                    {orgao.email}
                  </a>
                </li>
              </ul>
            </address>
          </section>

          <section aria-labelledby="rodape-canais" className={styles.coluna}>
            <h2 id="rodape-canais" className={styles.titulo}>
              Canais oficiais
            </h2>
            <ul className={styles.lista}>
              {contatos.map((contato) => {
                const href = linkDoCanal(contato.tipo, contato.valor);
                const rotulo =
                  contato.tipo === 'telefone'
                    ? `${contato.rotulo}: ${contato.valor}`
                    : contato.rotulo;
                return (
                  <li key={contato.id}>
                    {href ? (
                      <a className={styles.link} href={href}>
                        {rotulo}
                      </a>
                    ) : (
                      <span className={styles.texto}>
                        {contato.rotulo}: {contato.valor}
                      </span>
                    )}
                  </li>
                );
              })}
              {/* Confere de novo: o dado pode ter sido alterado fora do painel. */}
              {links
                .filter((link) => urlSegura(link.url))
                .map((link) => (
                  <li key={link.id}>
                    <a className={styles.link} href={link.url}>
                      {link.rotulo}
                    </a>
                  </li>
                ))}
            </ul>
          </section>
        </div>

        <p className={styles.notice}>{textos.avisoEducativo}</p>
      </div>
    </footer>
  );
}
