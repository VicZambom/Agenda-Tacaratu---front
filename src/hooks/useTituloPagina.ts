import { useEffect } from 'react';

const SUFIXO = 'Agenda Saúde Tacaratu';

/**
 * Atualiza o <title> da aba. Em aplicações de página única, o título é a
 * primeira coisa que o leitor de tela anuncia ao trocar de tela.
 */
export function useTituloPagina(titulo: string) {
  useEffect(() => {
    document.title = titulo ? `${titulo} — ${SUFIXO}` : SUFIXO;
  }, [titulo]);
}
