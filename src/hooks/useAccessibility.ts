import { useCallback, useLayoutEffect, useState } from 'react';
import type {
  ConfiguracaoAcessibilidade,
  ControlesAcessibilidade,
  EscalaFonte,
  ModoContraste,
  ModoDaltonismo,
} from '../types';

const CHAVE_STORAGE = 'agenda-tacaratu:acessibilidade:v1';

const ESCALAS_ORDENADAS: readonly EscalaFonte[] = [
  '90',
  '100',
  '112.5',
  '125',
  '137.5',
  '150',
  '175',
  '200',
];

const MODOS_CONTRASTE_VALIDOS: readonly ModoContraste[] = [
  'padrao',
  'alto-claro',
  'alto-escuro',
];

const CONFIGURACAO_PADRAO: ConfiguracaoAcessibilidade = {
  escalaFonte: '100',
  contraste: 'padrao',
  daltonismo: 'padrao',
};

const MENSAGENS_CONTRASTE: Record<ModoContraste, string> = {
  padrao: 'Contraste padrão ativado',
  'alto-claro': 'Alto contraste claro ativado',
  'alto-escuro': 'Alto contraste escuro ativado',
};

const MENSAGENS_DALTONISMO: Record<ModoDaltonismo, string> = {
  padrao: 'Cores padrão de daltonismo ativadas',
  'vermelho-verde': 'Modo protanopia e deuteranopia ativado',
  'azul-amarelo': 'Modo tritanopia ativado',
  cinza: 'Modo monocromático ativado',
};

function formatarEscalaPercentual(escala: EscalaFonte) {
  return `${escala.replace('.', ',')}%`;
}

/**
 * Converte valores antigos salvos no navegador (deuteranopia, protanopia,
 * tritanopia, monocromatico) para os modos atuais sem quebrar a página.
 */
function normalizarModoDaltonismo(valor: unknown): ModoDaltonismo {
  if (
    valor === 'padrao' ||
    valor === 'vermelho-verde' ||
    valor === 'azul-amarelo' ||
    valor === 'cinza'
  ) {
    return valor;
  }

  if (valor === 'deuteranopia' || valor === 'protanopia') {
    return 'vermelho-verde';
  }

  if (valor === 'tritanopia') {
    return 'azul-amarelo';
  }

  if (valor === 'monocromatico') {
    return 'cinza';
  }

  return CONFIGURACAO_PADRAO.daltonismo;
}

function carregarPreferenciasSalvas(): ConfiguracaoAcessibilidade {
  try {
    const salvo = window.localStorage.getItem(CHAVE_STORAGE);
    if (!salvo) {
      return CONFIGURACAO_PADRAO;
    }

    const dados = JSON.parse(salvo) as Record<string, unknown>;

    const escalaFonte = ESCALAS_ORDENADAS.includes(
      dados.escalaFonte as EscalaFonte,
    )
      ? (dados.escalaFonte as EscalaFonte)
      : CONFIGURACAO_PADRAO.escalaFonte;

    const contraste = MODOS_CONTRASTE_VALIDOS.includes(
      dados.contraste as ModoContraste,
    )
      ? (dados.contraste as ModoContraste)
      : CONFIGURACAO_PADRAO.contraste;

    const daltonismo = normalizarModoDaltonismo(dados.daltonismo);

    return { escalaFonte, contraste, daltonismo };
  } catch {
    return CONFIGURACAO_PADRAO;
  }
}

/**
 * Hook responsável por aplicar, salvar e anunciar mudanças de acessibilidade
 * visual (tamanho do texto, contraste e daltonismo).
 */
export function useAccessibility(): ControlesAcessibilidade {
  const [configuracao, setConfiguracao] = useState<ConfiguracaoAcessibilidade>(
    carregarPreferenciasSalvas,
  );
  const [mensagemStatus, setMensagemStatus] = useState('');

  useLayoutEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-font-scale', configuracao.escalaFonte);
    html.setAttribute('data-contrast', configuracao.contraste);
    html.setAttribute('data-color-mode', configuracao.daltonismo);

    try {
      window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(configuracao));
    } catch {
      // Ignora erro caso o navegador bloqueie o uso de localStorage
    }
  }, [configuracao]);

  const indiceAtual = ESCALAS_ORDENADAS.indexOf(configuracao.escalaFonte);
  const podeDiminuirFonte = indiceAtual > 0;
  const podeAumentarFonte = indiceAtual < ESCALAS_ORDENADAS.length - 1;
  const rotuloFonteAtual = formatarEscalaPercentual(configuracao.escalaFonte);

  const diminuirFonte = useCallback(() => {
    setConfiguracao((anterior) => {
      const indice = ESCALAS_ORDENADAS.indexOf(anterior.escalaFonte);
      if (indice <= 0) {
        return anterior;
      }
      const novaEscala = ESCALAS_ORDENADAS[indice - 1] ?? anterior.escalaFonte;
      setMensagemStatus(
        `Tamanho do texto ajustado para ${formatarEscalaPercentual(novaEscala)}`,
      );
      return { ...anterior, escalaFonte: novaEscala };
    });
  }, []);

  const aumentarFonte = useCallback(() => {
    setConfiguracao((anterior) => {
      const indice = ESCALAS_ORDENADAS.indexOf(anterior.escalaFonte);
      if (indice >= ESCALAS_ORDENADAS.length - 1) {
        return anterior;
      }
      const novaEscala = ESCALAS_ORDENADAS[indice + 1] ?? anterior.escalaFonte;
      setMensagemStatus(
        `Tamanho do texto ajustado para ${formatarEscalaPercentual(novaEscala)}`,
      );
      return { ...anterior, escalaFonte: novaEscala };
    });
  }, []);

  const resetarFonte = useCallback(() => {
    setConfiguracao((anterior) => ({ ...anterior, escalaFonte: '100' }));
    setMensagemStatus('Tamanho do texto ajustado para 100%');
  }, []);

  const setContraste = useCallback((modo: ModoContraste) => {
    setConfiguracao((anterior) => ({ ...anterior, contraste: modo }));
    setMensagemStatus(MENSAGENS_CONTRASTE[modo]);
  }, []);

  const setDaltonismo = useCallback((modo: ModoDaltonismo) => {
    setConfiguracao((anterior) => ({ ...anterior, daltonismo: modo }));
    setMensagemStatus(MENSAGENS_DALTONISMO[modo]);
  }, []);

  const restaurarPadrao = useCallback(() => {
    setConfiguracao(CONFIGURACAO_PADRAO);
    setMensagemStatus('Preferências de acessibilidade restauradas');
  }, []);

  return {
    configuracao,
    mensagemStatus,
    rotuloFonteAtual,
    podeDiminuirFonte,
    podeAumentarFonte,
    diminuirFonte,
    aumentarFonte,
    resetarFonte,
    setContraste,
    setDaltonismo,
    restaurarPadrao,
  };
}
