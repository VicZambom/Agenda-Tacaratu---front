import { useState } from 'react';
import { Alert } from '../../../../components/Alert/Alert';
import { Button } from '../../../../components/Button/Button';
import { TextAreaField } from '../../../../components/Form/TextAreaField';
import { TextField } from '../../../../components/Form/TextField';
import { Modal } from '../../../../components/Modal/Modal';
import { hoje } from '../../../Agenda/consulta';
import { reagendarLancamento } from '../../../../services/agendaAdminService';
import { ErroServico, mensagemDoErro } from '../../../../services/erros';
import type { LancamentoAdmin } from '../../../../types/agendaAdmin';
import { dataCurta } from '../../../../utils/diretorio';

interface ModalReagendarProps {
  lancamento: LancamentoAdmin;
  responsavel: string;
  onFechar: () => void;
  onReagendado: (lancamento: LancamentoAdmin) => void;
}

/**
 * Reagendamento: nova data e horário, com motivo opcional (RF-016).
 * Use com key={lancamento.id} para os campos começarem com os dados atuais.
 */
export function ModalReagendar({
  lancamento,
  responsavel,
  onFechar,
  onReagendado,
}: ModalReagendarProps) {
  const [data, setData] = useState(lancamento.data);
  const [inicio, setInicio] = useState(lancamento.inicio);
  const [motivo, setMotivo] = useState('');
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erroEnvio, setErroEnvio] = useState<string>();
  const [enviando, setEnviando] = useState(false);

  /** Atualiza o campo e tira o erro dele, que pode não valer mais. */
  const mudar =
    (definir: (valor: string) => void, ...campos: string[]) =>
    (valor: string) => {
      definir(valor);
      setErros((atuais) =>
        Object.fromEntries(
          Object.entries(atuais).filter(([id]) => !campos.includes(id)),
        ),
      );
    };

  const confirmar = async () => {
    setEnviando(true);
    setErros({});
    setErroEnvio(undefined);
    try {
      const salvo = await reagendarLancamento(
        lancamento.id,
        { data, inicio, motivo },
        responsavel,
      );
      onReagendado(salvo);
    } catch (erro) {
      const campos =
        erro instanceof ErroServico
          ? (erro.detalhes?.erros as Record<string, string> | undefined)
          : undefined;
      if (campos) {
        setErros(campos);
        const primeiro = Object.keys(campos)[0];
        if (primeiro) document.getElementById(primeiro)?.focus();
      } else {
        setErroEnvio(
          mensagemDoErro(erro, 'Não foi possível reagendar. Tente de novo.'),
        );
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      aberto
      titulo="Reagendar lançamento"
      onFechar={onFechar}
      acoes={
        <>
          <Button
            carregando={enviando}
            textoCarregando="Reagendando"
            onClick={confirmar}
          >
            Confirmar nova data
          </Button>
          <Button variant="outline" onClick={onFechar}>
            Voltar
          </Button>
        </>
      }
    >
      <p>
        <strong>{lancamento.servico}</strong>, hoje marcado para{' '}
        {dataCurta(lancamento.data)} às {lancamento.inicio}. A situação das
        vagas continua a mesma.
      </p>
      {erroEnvio && (
        <Alert tom="erro" anuncio="assertivo">
          {erroEnvio}
        </Alert>
      )}
      <TextField
        id="reagendar-data"
        label="Nova data"
        type="date"
        value={data}
        onChange={mudar(setData, 'reagendar-data', 'reagendar-inicio')}
        min={hoje()}
        erro={erros['reagendar-data']}
        obrigatorio
      />
      <TextField
        id="reagendar-inicio"
        label="Novo horário de início"
        type="time"
        value={inicio}
        onChange={mudar(setInicio, 'reagendar-data', 'reagendar-inicio')}
        erro={erros['reagendar-inicio']}
        obrigatorio
      />
      <TextAreaField
        id="reagendar-motivo"
        label="Motivo"
        value={motivo}
        onChange={setMotivo}
        dica="Fica registrado no histórico."
        mostrarOpcional
        maxLength={280}
        linhas={2}
      />
    </Modal>
  );
}
