import { Icone } from './Icone';
import styles from './Situacao.module.css';

interface SituacaoProps {
  valor: string;
}

const rotulos = {
  disponivel: 'Vagas disponíveis',
  esgotado: 'Vagas esgotadas',
  cancelado: 'Serviço cancelado',
  encerrado: 'Encerrado',
  desconhecida: 'Situação não informada',
};
export function Situacao({ valor }: SituacaoProps) {
  const tipo =
    typeof valor === 'string' && Object.hasOwn(rotulos, valor)
      ? (valor as keyof typeof rotulos)
      : 'desconhecida';
  return (
    <span className={`${styles.situacao} ${styles[tipo]}`}>
      <Icone circulo nome={tipo} />
      {rotulos[tipo]}
    </span>
  );
}
