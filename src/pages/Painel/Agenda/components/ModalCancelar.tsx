import { useState } from 'react';
import { Alert } from '../../../../components/Alert/Alert';
import { Button } from '../../../../components/Button/Button';
import { TextAreaField } from '../../../../components/Form/TextAreaField';
import { Modal } from '../../../../components/Modal/Modal';
import { cancelarLancamento } from '../../../../services/agendaAdminService';
import { mensagemDoErro } from '../../../../services/erros';
import type { LancamentoAdmin } from '../../../../types/agendaAdmin';
import { dataCurta } from '../../../../utils/diretorio';

interface ModalCancelarProps {
  lancamento: LancamentoAdmin | null;
  responsavel: string;
  onFechar: () => void;
  onCancelado: (lancamento: LancamentoAdmin) => void;
}

/** Cancelamento com motivo obrigatório, registrado no histórico (RF-016). */
export function ModalCancelar({
  lancamento,
  responsavel,
  onFechar,
  onCancelado,
}: ModalCancelarProps) {
  const [motivo, setMotivo] = useState('');
  const [erroCampo, setErroCampo] = useState<string>();
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  const fechar = () => {
    setMotivo('');
    setErroCampo(undefined);
    setErroEnvio(undefined);
    onFechar();
  };

  const confirmar = async () => {
    if (!lancamento) return;
    if (motivo.trim().length < 5) {
      setErroCampo('Explique o motivo do cancelamento.');
      document.getElementById('motivo-cancelamento')?.focus();
      return;
    }
    setEnviando(true);
    setErroEnvio(undefined);
    try {
      const salvo = await cancelarLancamento(
        lancamento.id,
        motivo,
        responsavel,
      );
      setMotivo('');
      setErroCampo(undefined);
      onCancelado(salvo);
    } catch (erro) {
      setErroEnvio(
        mensagemDoErro(erro, 'Não foi possível cancelar. Tente de novo.'),
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      aberto={lancamento !== null}
      titulo="Cancelar lançamento?"
      papel="alertdialog"
      onFechar={fechar}
      acoes={
        <>
          <Button
            variant="danger"
            carregando={enviando}
            textoCarregando="Cancelando"
            onClick={confirmar}
          >
            Cancelar lançamento
          </Button>
          <Button variant="outline" onClick={fechar}>
            Voltar sem cancelar
          </Button>
        </>
      }
    >
      {lancamento && (
        <p>
          <strong>{lancamento.servico}</strong> em {dataCurta(lancamento.data)}{' '}
          às {lancamento.inicio}. O site vai mostrar “Cancelado” e o lançamento
          não poderá mais ser editado.
        </p>
      )}
      {erroEnvio && (
        <Alert tom="erro" anuncio="assertivo">
          {erroEnvio}
        </Alert>
      )}
      <TextAreaField
        id="motivo-cancelamento"
        label="Motivo do cancelamento"
        value={motivo}
        onChange={setMotivo}
        dica="Fica registrado no histórico. Exemplo: Profissional em licença."
        erro={erroCampo}
        obrigatorio
        maxLength={280}
      />
    </Modal>
  );
}
