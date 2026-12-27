import { useRef, useState } from 'react';
import type { Curso } from '../types';
import { validarArquivo, type Progresso } from '../utils/progresso';
import { getHorasComplementares } from '../utils/cargaHoraria';
import { Modal } from './Modal';

export function ImportButton({ curso, estado, onImport }: {
  curso: Curso;
  estado: Progresso;
  onImport: (novo: Progresso) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<ReturnType<typeof validarArquivo> | null>(null);
  const [message, setMessage] = useState('');
  const [reading, setReading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setReading(true);
    setMessage('');
    try {
      if (file.size > 1024 * 1024) throw new Error('O arquivo excede 1 MB.');
      setPending(validarArquivo(await file.text(), curso, estado, getHorasComplementares(curso)));
    } catch (error) {
      setMessage(error instanceof Error && !(error instanceof SyntaxError)
        ? error.message : 'Não foi possível ler o arquivo JSON.');
    } finally {
      setReading(false);
    }
  }

  return (
    <>
      <input
        ref={fileRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFile}
      />
      <button
        className="action-button" disabled={reading}
        onClick={() => fileRef.current?.click()}
        title="Importar progresso"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 10V1M8 1L5 4M8 1l3 3M2 12v2h12v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        Importar
      </button>

      {pending && (
        <Modal label="Confirmar importação" onClose={() => setPending(null)}>
          <div className="import-confirm-dialog">
            <p className="import-confirm-text">
              Substituir o progresso de {curso.codigoCurso}? O plano ficará com {pending.estado.cursadas.size} cursadas,
              {' '}{pending.estado.cursando.size} em andamento, {pending.estado.complementares} h complementares
              e {Object.keys(pending.estado.plano).length} mudanças de semestre.
            </p>
            {pending.legado && <p>Arquivo 1.0. As horas, os movimentos e as marcações compatíveis vêm do plano atual.</p>}
            <div className="import-confirm-actions">
              <button className="import-confirm-btn import-confirm-cancel" onClick={() => setPending(null)}>Cancelar</button>
              <button className="import-confirm-btn import-confirm-ok" onClick={() => {
                onImport(pending.estado);
                setPending(null);
                setMessage('Progresso importado.');
              }}>Importar</button>
            </div>
          </div>
        </Modal>
      )}
      {message && <div className="import-toast" role="status">{message}
        <button className="import-toast-close" aria-label="Fechar aviso" onClick={() => setMessage('')}>×</button>
      </div>}
    </>
  );
}
