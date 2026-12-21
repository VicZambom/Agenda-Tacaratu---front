import styles from './Icone.module.css';
const caminhos = {
  agenda: 'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
  lista: 'M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1',
  filtro: 'M3 6h7m4 0h7M3 12h12m4 0h2M3 18h3m4 0h11M10 4v4m5 2v4m-5 2v4',
  local:
    'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  impressora: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 12h1',
  voltar: 'm14 6-6 6 6 6',
  ir: 'm10 6 6 6-6 6',
  disponivel: 'm7 12 3 3 7-7',
  esgotado: 'M7 12h10',
  cancelado: 'm8 8 8 8m0-8-8 8',
  encerrado: 'M12 6v6l4 2',
  desconhecida: 'M9 9a3 3 0 1 1 5 2l-2 2v1m0 3h.01',
  info: 'M12 11v5m0-9h.01',
  rede: 'm4 17 0 3m5-8v8m5-12v12m5-17v17',
};
interface IconeProps {
  nome: keyof typeof caminhos;
  circulo?: boolean;
}

export function Icone({ nome, circulo = false }: IconeProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={styles.icone}
    >
      {circulo && <circle cx="12" cy="12" r="10" />}
      <path d={caminhos[nome]} />
    </svg>
  );
}
