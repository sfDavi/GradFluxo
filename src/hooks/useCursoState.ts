import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Curso, Disciplina } from '../types';
import { calcularStatus } from '../utils/calcularStatus';
import { getHorasComplementares } from '../utils/cargaHoraria';

// ─── localStorage helpers ───

function getStorageKey(codigoCurso: string): string {
  return `gradfluxo-cursadas-${codigoCurso}`;
}

function getPlanKey(codigoCurso: string): string {
  return `gradfluxo-plano-${codigoCurso}`;
}

interface PlanoData {
  codigoCurso: string;
  movimentos: Record<string, number>;
}

function loadPlano(codigoCurso: string): Record<string, number> {
  try {
    const stored = localStorage.getItem(getPlanKey(codigoCurso));
    if (stored) {
      const data: PlanoData = JSON.parse(stored);
      if (data && data.codigoCurso === codigoCurso && data.movimentos) {
        return data.movimentos;
      }
    }
  } catch {
    // ignore corrupted data
  }
  return {};
}

function savePlano(codigoCurso: string, movimentos: Record<string, number>): void {
  if (Object.keys(movimentos).length === 0) {
    localStorage.removeItem(getPlanKey(codigoCurso));
  } else {
    const data: PlanoData = { codigoCurso, movimentos };
    localStorage.setItem(getPlanKey(codigoCurso), JSON.stringify(data));
  }
}

function loadCursadas(codigoCurso: string): Set<string> {
  try {
    const stored = localStorage.getItem(getStorageKey(codigoCurso));
    if (stored) {
      const arr = JSON.parse(stored);
      if (Array.isArray(arr)) {
        return new Set(arr);
      }
    }
  } catch {
    // ignore corrupted data
  }
  return new Set();
}

function saveCursadas(codigoCurso: string, cursadas: Set<string>): void {
  if (cursadas.size === 0) {
    localStorage.removeItem(getStorageKey(codigoCurso));
  } else {
    localStorage.setItem(getStorageKey(codigoCurso), JSON.stringify([...cursadas]));
  }
}

function getComplementaresKey(codigoCurso: string): string {
  return `gradfluxo-complementares-${codigoCurso}`;
}

function loadComplementares(codigoCurso: string, max: number): number {
  try {
    const stored = localStorage.getItem(getComplementaresKey(codigoCurso));
    if (stored) {
      const horas = Number(stored);
      if (Number.isFinite(horas)) {
        return Math.min(Math.max(Math.round(horas), 0), max);
      }
    }
  } catch {
    // ignore corrupted data
  }
  return 0;
}

function saveComplementares(codigoCurso: string, horas: number): void {
  if (horas <= 0) {
    localStorage.removeItem(getComplementaresKey(codigoCurso));
  } else {
    localStorage.setItem(getComplementaresKey(codigoCurso), String(horas));
  }
}

function getCursandoKey(codigoCurso: string): string {
  return `gradfluxo-cursando-${codigoCurso}`;
}

function loadCursando(codigoCurso: string): Set<string> {
  try {
    const stored = localStorage.getItem(getCursandoKey(codigoCurso));
    if (stored) {
      const arr = JSON.parse(stored);
      if (Array.isArray(arr)) return new Set(arr);
    }
  } catch {
    // ignore corrupted data
  }
  return new Set();
}

function saveCursando(codigoCurso: string, cursando: Set<string>): void {
  if (cursando.size === 0) {
    localStorage.removeItem(getCursandoKey(codigoCurso));
  } else {
    localStorage.setItem(getCursandoKey(codigoCurso), JSON.stringify([...cursando]));
  }
}

// ─── Hook ───

export function useCursoState(curso: Curso) {
  const [cursadas, setCursadas] = useState<Set<string>>(() => loadCursadas(curso.codigoCurso));
  const [plano, setPlano] = useState<Record<string, number>>(() => loadPlano(curso.codigoCurso));
  const [undoInfo, setUndoInfo] = useState<{
    snapshot: Set<string>;
    nomeDisciplina: string;
    cascadeCount: number;
  } | null>(null);
  const [cursando, setCursando] = useState<Set<string>>(() => loadCursando(curso.codigoCurso));

  // Teto das atividades complementares: fixo por grade, derivado do JSON
  const horasComplementares = useMemo(() => getHorasComplementares(curso), [curso]);

  const [complementares, setComplementares] = useState<number>(() =>
    loadComplementares(curso.codigoCurso, horasComplementares)
  );

  // ─── Persistence ───

  useEffect(() => {
    saveCursadas(curso.codigoCurso, cursadas);
  }, [curso.codigoCurso, cursadas]);

  useEffect(() => {
    savePlano(curso.codigoCurso, plano);
  }, [curso.codigoCurso, plano]);

  useEffect(() => {
    saveCursando(curso.codigoCurso, cursando);
  }, [curso.codigoCurso, cursando]);

  useEffect(() => {
    saveComplementares(curso.codigoCurso, complementares);
  }, [curso.codigoCurso, complementares]);

  // ─── Derived data ───

  const statusMap = useMemo(
    () => calcularStatus(curso.disciplinas, cursadas),
    [curso.disciplinas, cursadas]
  );

  const disciplinasMap = useMemo(() => {
    const map = new Map<string, Disciplina>();
    for (const d of curso.disciplinas) {
      map.set(d.codigoDisciplina, d);
    }
    return map;
  }, [curso.disciplinas]);

  const validCodes = useMemo(
    () => new Set(curso.disciplinas.map((d) => d.codigoDisciplina)),
    [curso.disciplinas]
  );

  const dependentsMap = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const d of curso.disciplinas) {
      for (const pre of d.prerequisitos) {
        const list = map.get(pre) || [];
        list.push(d.codigoDisciplina);
        map.set(pre, list);
      }
    }
    return map;
  }, [curso.disciplinas]);

  const semestreMap = useMemo(() => {
    const map = new Map<number, Disciplina[]>();
    for (const d of curso.disciplinas) {
      const sem = plano[d.codigoDisciplina] ?? d.semestre;
      const list = map.get(sem) || [];
      list.push(d);
      map.set(sem, list);
    }
    return map;
  }, [curso.disciplinas, plano]);

  const semestres = useMemo(
    () => Array.from(semestreMap.keys()).sort((a, b) => a - b),
    [semestreMap]
  );

  const hasPlano = Object.keys(plano).length > 0;

  const progressInfo = useMemo(() => {
    let disciplinasHoras = 0;
    for (const d of curso.disciplinas) {
      if (cursadas.has(d.codigoDisciplina)) {
        disciplinasHoras += d.cargaHoraria;
      }
    }
    // as complementares entram no total: sem elas a barra tem um teto
    // abaixo de 100% que o aluno não tem como explicar
    const completed = disciplinasHoras + complementares;
    const total = curso.cargaHorariaTotal;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    return { completed, total, percentage, disciplinasHoras };
  }, [curso.disciplinas, curso.cargaHorariaTotal, cursadas, complementares]);

  // ─── Handlers ───

  const handleDisciplinaClick = useCallback(
    (codigoDisciplina: string) => {
      const status = statusMap.get(codigoDisciplina);
      if (status === 'cursavel') {
        setUndoInfo(null);
        setCursando((prev) => {
          if (!prev.has(codigoDisciplina)) return prev;
          const next = new Set(prev);
          next.delete(codigoDisciplina);
          return next;
        });
        setCursadas((prev) => {
          const next = new Set(prev);
          next.add(codigoDisciplina);
          return next;
        });
      } else if (status === 'cursada') {
        // Compute toRemove outside updaters so it's available for both setCursadas and setCursando
        const snapshot = new Set(cursadas);
        const toRemove = new Set<string>();
        const queue = [codigoDisciplina];
        while (queue.length > 0) {
          const code = queue.pop()!;
          if (toRemove.has(code)) continue;
          toRemove.add(code);
          const deps = dependentsMap.get(code) || [];
          for (const dep of deps) {
            if (cursadas.has(dep)) {
              queue.push(dep);
            }
          }
        }
        const cascadeCount = toRemove.size - 1;
        if (cascadeCount > 0) {
          const disc = disciplinasMap.get(codigoDisciplina);
          setUndoInfo({
            snapshot,
            nomeDisciplina: disc?.nomeDisciplina || codigoDisciplina,
            cascadeCount,
          });
        } else {
          setUndoInfo(null);
        }
        setCursadas((prev) => {
          const next = new Set(prev);
          for (const code of toRemove) next.delete(code);
          return next;
        });
        setCursando((prev) => {
          if ([...toRemove].every(code => !prev.has(code))) return prev;
          const next = new Set(prev);
          for (const code of toRemove) next.delete(code);
          return next;
        });
      }
    },
    [statusMap, dependentsMap, disciplinasMap, cursadas]
  );

  const handleUndo = useCallback(() => {
    if (undoInfo) {
      setCursadas(undoInfo.snapshot);
      setUndoInfo(null);
    }
  }, [undoInfo]);

  const handleUndoDismiss = useCallback(() => {
    setUndoInfo(null);
  }, []);

  const handleToggleCursando = useCallback((codigoDisciplina: string) => {
    setCursando((prev) => {
      const next = new Set(prev);
      if (next.has(codigoDisciplina)) next.delete(codigoDisciplina);
      else next.add(codigoDisciplina);
      return next;
    });
  }, []);

  const handleResetPlano = useCallback(() => {
    setPlano({});
    setCursadas(new Set());
    setCursando(new Set());
    setComplementares(0);
    setUndoInfo(null);
  }, []);

  const handleComplementaresChange = useCallback(
    (horas: number) => {
      if (!Number.isFinite(horas)) return;
      setComplementares(Math.min(Math.max(Math.round(horas), 0), horasComplementares));
    },
    [horasComplementares]
  );

  const handleMarkSemestre = useCallback(
    (sem: number) => {
      const disciplinas = semestreMap.get(sem);
      if (!disciplinas) return;
      const allCursadas = disciplinas.every((d) => cursadas.has(d.codigoDisciplina));
      if (allCursadas) {
        setCursadas((prev) => {
          const next = new Set(prev);
          const toRemove = new Set<string>();
          const queue = disciplinas.map((d) => d.codigoDisciplina);
          for (const code of queue) toRemove.add(code);
          while (queue.length > 0) {
            const code = queue.pop()!;
            for (const dep of dependentsMap.get(code) || []) {
              if (next.has(dep) && !toRemove.has(dep)) {
                toRemove.add(dep);
                queue.push(dep);
              }
            }
          }
          for (const code of toRemove) next.delete(code);
          return next;
        });
        setUndoInfo(null);
      } else {
        const cursaveisNoSem = disciplinas
          .filter((d) => statusMap.get(d.codigoDisciplina) === 'cursavel')
          .map((d) => d.codigoDisciplina);
        setCursadas((prev) => {
          const next = new Set(prev);
          for (const code of cursaveisNoSem) next.add(code);
          return next;
        });
      }
    },
    [semestreMap, cursadas, statusMap, dependentsMap]
  );

  return {
    cursadas,
    setCursadas,
    cursando,
    handleToggleCursando,
    plano,
    setPlano,
    statusMap,
    disciplinasMap,
    dependentsMap,
    validCodes,
    progressInfo,
    semestreMap,
    semestres,
    hasPlano,
    undoInfo,
    handleDisciplinaClick,
    handleUndo,
    handleUndoDismiss,
    handleResetPlano,
    handleMarkSemestre,
    complementares,
    horasComplementares,
    handleComplementaresChange,
  };
}
