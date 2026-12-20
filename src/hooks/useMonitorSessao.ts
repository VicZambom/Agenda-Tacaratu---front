import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AVISO_ANTES_DE_EXPIRAR_MS,
  INTERVALO_VALIDACAO_SESSAO_MS,
  TEMPO_INATIVIDADE_MS,
} from '../constants/seguranca';
import { validarSessao } from '../services/authService';
import { useAuth } from './useAuth';

const EVENTOS_ATIVIDADE = [
  'pointerdown',
  'keydown',
  'wheel',
  'touchstart',
] as const;

/**
 * Monitora a sessão do painel (RNF-SEG-03):
 * 1. Expiração por inatividade, com aviso antes de expirar.
 * 2. Encerramento remoto: confere periodicamente se a sessão ainda vale.
 */
export function useMonitorSessao() {
  const { sessao, sair } = useAuth();
  const ultimaAtividade = useRef(0);
  const [segundosRestantes, setSegundosRestantes] = useState<number | null>(
    null,
  );
  const avisoAberto = segundosRestantes !== null;

  const continuar = useCallback(() => {
    ultimaAtividade.current = Date.now();
    setSegundosRestantes(null);
  }, []);

  // Registra atividade. Com o aviso aberto, só o botão "Continuar" renova.
  useEffect(() => {
    if (!sessao || avisoAberto) return undefined;
    const registrar = () => {
      ultimaAtividade.current = Date.now();
    };
    EVENTOS_ATIVIDADE.forEach((evento) =>
      window.addEventListener(evento, registrar, { passive: true }),
    );
    return () =>
      EVENTOS_ATIVIDADE.forEach((evento) =>
        window.removeEventListener(evento, registrar),
      );
  }, [sessao, avisoAberto]);

  // Relógio de inatividade (reinicia a contagem quando a sessão começa).
  useEffect(() => {
    if (!sessao) return undefined;
    ultimaAtividade.current = Date.now();
    const intervalo = window.setInterval(() => {
      const restante =
        TEMPO_INATIVIDADE_MS - (Date.now() - ultimaAtividade.current);
      if (restante <= 0) {
        window.clearInterval(intervalo);
        setSegundosRestantes(null);
        void sair('inatividade');
      } else if (restante <= AVISO_ANTES_DE_EXPIRAR_MS) {
        setSegundosRestantes(Math.ceil(restante / 1000));
      }
    }, 1000);
    return () => window.clearInterval(intervalo);
  }, [sessao, sair]);

  // Encerramento remoto: confere a cada minuto e quando a aba volta ao foco.
  useEffect(() => {
    if (!sessao) return undefined;
    let ativo = true;
    const conferir = async () => {
      const valida = await validarSessao(sessao);
      if (ativo && !valida) void sair('sessao-encerrada');
    };
    const aoMudarVisibilidade = () => {
      if (document.visibilityState === 'visible') void conferir();
    };
    const intervalo = window.setInterval(
      conferir,
      INTERVALO_VALIDACAO_SESSAO_MS,
    );
    document.addEventListener('visibilitychange', aoMudarVisibilidade);
    void conferir();
    return () => {
      ativo = false;
      window.clearInterval(intervalo);
      document.removeEventListener('visibilitychange', aoMudarVisibilidade);
    };
  }, [sessao, sair]);

  return { avisoAberto, segundosRestantes: segundosRestantes ?? 0, continuar };
}
