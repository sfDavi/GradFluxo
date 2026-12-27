import { Modal } from './Modal';
import type { Progresso } from '../utils/progresso';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Curso } from '../types';

interface SaveButtonProps {
  curso: Curso;
  estado: Progresso;
  temporario: boolean;
}

export function SaveButton({ curso, estado, temporario }: SaveButtonProps) {
  const [open, setOpen] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Foco inicial no botão de baixar
  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
  }, [open]);

  const handleDownload = useCallback(() => {
    const data = {
      versao: '2.0',
      codigoCurso: curso.codigoCurso,
      nomeCurso: curso.nomeCurso,
      cursadas: [...estado.cursadas],
      cursando: [...estado.cursando],
      plano: estado.plano,
      complementares: estado.complementares,
      dataExportacao: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().slice(0, 10);
    const filename = `gradfluxo-${curso.codigoCurso}-${today}.json`;

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  }, [curso.codigoCurso, curso.nomeCurso, estado]);

  return (
    <>
      <button className="action-button" onClick={() => setOpen(true)} title="Salvar progresso">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M2.75 2.75h7.5L13.25 5.75v7.5h-10.5v-10.5zM5.25 2.75v3.5h4.5v-3.5M5.25 13.25v-3.75h5.5v3.75"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Salvar
      </button>

      {open && (
        <Modal label="Salvar progresso" onClose={close}>
          <div className="save-dialog">
            <h2 className="save-dialog-title" id="save-dialog-title">
              {temporario ? 'Baixe uma cópia para guardar o progresso' : 'Seu progresso já está salvo'}
            </h2>
            <p className="save-dialog-text">
              O arquivo inclui disciplinas cursadas e em andamento, horas complementares e mudanças
              de semestre. Use Importar na mesma grade para recuperar o planejamento.
            </p>
            <p className="save-dialog-hint">
              {temporario ? 'O armazenamento local está indisponível.' : 'Limpar os dados do navegador apaga a cópia local.'}
            </p>
            <div className="save-dialog-actions">
              <button className="import-confirm-btn import-confirm-cancel" onClick={close}>
                Fechar
              </button>
              <button
                ref={confirmRef}
                className="import-confirm-btn import-confirm-ok"
                onClick={handleDownload}
              >
                Baixar arquivo
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
