import { useEffect, useMemo, useRef, useState } from 'react';
import type { Curso, Nucleo } from '../types';
import { getPassoComplementares } from '../utils/cargaHoraria';

interface ProgressByNucleoProps {
  curso: Curso;
  cursadas: Set<string>;
  /** Horas de atividades complementares já cumpridas, informadas pelo aluno. */
  complementares: number;
  /** Teto das complementares nesta grade. 0 esconde a linha. */
  horasComplementares: number;
  onChangeComplementares: (horas: number) => void;
}

const nucleoConfig: { nucleo: Nucleo; label: string; cssVar: string; field: keyof Curso }[] = [
  { nucleo: 'comum', label: 'Comum', cssVar: 'var(--nucleo-comum)', field: 'cargaHorariaNucleoComum' },
  { nucleo: 'especifico', label: 'Específico', cssVar: 'var(--nucleo-especifico)', field: 'cargaHorariaNucleoEspecifico' },
  { nucleo: 'livre', label: 'Livre', cssVar: 'var(--nucleo-livre)', field: 'cargaHorariaNucleoLivre' },
  { nucleo: 'optativo', label: 'Optativo', cssVar: 'var(--nucleo-optativo)', field: 'cargaHorariaNucleoOptativo' },
];

export function ProgressByNucleo({
  curso,
  cursadas,
  complementares,
  horasComplementares,
  onChangeComplementares,
}: ProgressByNucleoProps) {
  // o passo depende do teto da grade: ver getPassoComplementares
  const passo = getPassoComplementares(horasComplementares);
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editando) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editando]);

  const nucleoProgress = useMemo(() => {
    const hours: Record<Nucleo, number> = { comum: 0, especifico: 0, livre: 0, optativo: 0 };
    for (const d of curso.disciplinas) {
      if (cursadas.has(d.codigoDisciplina)) {
        hours[d.nucleo] += d.cargaHoraria;
      }
    }
    return nucleoConfig.map(({ nucleo, label, cssVar, field }) => {
      const total = curso[field] as number;
      const completed = hours[nucleo];
      const percentage = total > 0 ? (completed / total) * 100 : 0;
      return { nucleo, label, cssVar, completed, total, percentage };
    });
  }, [curso, cursadas]);

  const complPercent =
    horasComplementares > 0 ? (complementares / horasComplementares) * 100 : 0;

  function abrirEdicao() {
    setRascunho(String(complementares));
    setEditando(true);
  }

  function confirmarEdicao() {
    const horas = Number(rascunho.replace(',', '.'));
    if (rascunho.trim() !== '' && Number.isFinite(horas)) {
      onChangeComplementares(horas);
    }
    setEditando(false);
  }

  return (
    <div className="progress-by-nucleo">
      {nucleoProgress.map((item) => (
        <div key={item.nucleo} className="nucleo-progress-row">
          <div className="nucleo-progress-label">
            <span className="nucleo-progress-dot" style={{ background: item.cssVar }} />
            <span className="nucleo-progress-name">{item.label}</span>
            <span className="nucleo-progress-value">
              {item.completed}h / {item.total}h ({item.percentage.toFixed(0)}%)
            </span>
          </div>
          <div className="nucleo-progress-track">
            <div
              className="nucleo-progress-fill"
              style={{
                width: `${Math.min(item.percentage, 100)}%`,
                background: item.cssVar,
              }}
            />
          </div>
        </div>
      ))}

      {horasComplementares > 0 && (
        <div className="nucleo-progress-row compl-row">
          <div className="nucleo-progress-label">
            <span className="nucleo-progress-dot compl-dot" />
            <span className="nucleo-progress-name">Atividades Complementares</span>

            {editando ? (
              <span className="compl-edit">
                <input
                  ref={inputRef}
                  className="compl-input"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={horasComplementares}
                  step={1}
                  value={rascunho}
                  aria-label="Horas de atividades complementares cumpridas"
                  onChange={(e) => setRascunho(e.target.value)}
                  onBlur={confirmarEdicao}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') confirmarEdicao();
                    if (e.key === 'Escape') setEditando(false);
                  }}
                />
                <span className="compl-edit-suffix">h / {horasComplementares}h</span>
              </span>
            ) : (
              <button
                type="button"
                className="nucleo-progress-value compl-value"
                onClick={abrirEdicao}
                title="Clique para digitar as horas"
              >
                <span className="compl-value-num">{complementares}h</span> / {horasComplementares}h
                ({complPercent.toFixed(0)}%)
              </button>
            )}
          </div>

          <input
            className="compl-slider"
            type="range"
            min={0}
            max={horasComplementares}
            step={passo}
            value={complementares}
            aria-label="Horas de atividades complementares cumpridas"
            style={{ '--pct': `${complPercent}%` } as React.CSSProperties}
            onChange={(e) => onChangeComplementares(Number(e.target.value))}
          />
        </div>
      )}
    </div>
  );
}
