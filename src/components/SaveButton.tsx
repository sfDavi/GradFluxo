import { useCallback, useEffect, useRef, useState } from 'react';
import type { Curso } from '../types';

interface SaveButtonProps {
  curso: Curso;
  cursadas: Set<string>;
}

export function SaveButton({ curso, cursadas }: SaveButtonProps) {
  const [open, setOpen] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Escape fecha o diálogo; foco inicial no botão de baixar
  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleDownload = useCallback(() => {
    const data = {
      versao: '1.0',
      codigoCurso: curso.codigoCurso,
      nomeCurso: curso.nomeCurso,
      cursadas: [...cursadas],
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
  }, [curso.codigoCurso, curso.nomeCurso, cursadas]);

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
        <>
          <div className="drawer-backdrop" onClick={close} />
          <div
            className="save-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-dialog-title"
          >
            <h2 className="save-dialog-title" id="save-dialog-title">
              Seu progresso já está salvo
            </h2>
            <p className="save-dialog-text">
              Tudo que você marca fica guardado neste navegador. Quando voltar, o fluxograma
              estará do jeito que você deixou, sem precisar salvar nada.
            </p>
            <p className="save-dialog-text">
              Quer baixar um arquivo com as disciplinas marcadas? Serve para abrir seu progresso
              em outro navegador ou computador, pelo botão Importar, e para guardar uma cópia de
              segurança.
            </p>
            <p className="save-dialog-hint">
              Limpar os dados do navegador apaga o progresso guardado aqui.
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
        </>
      )}
    </>
  );
}
