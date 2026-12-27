import { read, write } from '../utils/storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Curso, Disciplina } from '../types';
import { normalizar, percentual, type Progresso } from '../utils/progresso';
import { calcularStatus } from '../utils/calcularStatus';
import {
  getHorasComplementares,
  loadComplementares,
  saveComplementares,
} from '../utils/cargaHoraria';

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
    const stored = read(getPlanKey(codigoCurso));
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
    write(getPlanKey(codigoCurso), null);
  } else {
    const data: PlanoData = { codigoCurso, movimentos };
    write(getPlanKey(codigoCurso), JSON.stringify(data));
  }
}

function loadCursadas(codigoCurso: string): Set<string> {
  try {
    const stored = read(getStorageKey(codigoCurso));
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
    write(getStorageKey(codigoCurso), null);
  } else {
    write(getStorageKey(codigoCurso), JSON.stringify([...cursadas]));
  }
}

function getCursandoKey(codigoCurso: string): string {
  return `gradfluxo-cursando-${codigoCurso}`;
}

function loadCursando(codigoCurso: string): Set<string> {
  try {
    const stored = read(getCursandoKey(codigoCurso));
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
    write(getCursandoKey(codigoCurso), null);
  } else {
    write(getCursandoKey(codigoCurso), JSON.stringify([...cursando]));
  }
}

// ─── Hook ───

export function useCursoState(curso: Curso) {
  const horasComplementares = useMemo(() => getHorasComplementares(curso), [curso]);
  const [estado, setEstado] = useState(() => normalizar(curso, {
    cursadas: loadCursadas(curso.codigoCurso),
    cursando: loadCursando(curso.codigoCurso),
    plano: loadPlano(curso.codigoCurso),
    complementares: loadComplementares(curso.codigoCurso, horasComplementares),
  }));
  const { cursadas, cursando, plano, complementares } = estado;
  const [undoInfo, setUndoInfo] = useState<{
    snapshot: Progresso;
    nomeDisciplina: string;
    cascadeCount: number;
  } | null>(null);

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
    const percentage = percentual(completed, total, 1);
    return { completed, total, percentage, disciplinasHoras };
  }, [curso.disciplinas, curso.cargaHorariaTotal, cursadas, complementares]);

  // ─── Handlers ───

  const aplicar = useCallback((novo: Progresso) => {
    setUndoInfo(null);
    setEstado(novo);
  }, []);

  const alterarCursadas = (codigos: string[], remover: boolean) => {
    const novaLista = new Set(cursadas);
    for (const id of codigos) {
      if (remover) novaLista.delete(id);
      else if (statusMap.get(id) === 'cursavel') novaLista.add(id);
    }
    const novo = normalizar(curso, { ...estado, cursadas: novaLista });
    aplicar(novo);
    const cascadeCount = novaLista.size - novo.cursadas.size;
    if (remover && cascadeCount > 0) {
      setUndoInfo({
        snapshot: estado,
        nomeDisciplina: codigos.length === 1 ? disciplinasMap.get(codigos[0])!.nomeDisciplina : 'o semestre',
        cascadeCount,
      });
    }
  };

  const handleDisciplinaClick = (id: string) => {
    if (statusMap.get(id) === 'nao_cursavel') return;
    alterarCursadas([id], cursadas.has(id));
  };

  const handleMarkSemestre = (sem: number) => {
    const ids = semestreMap.get(sem)?.map(d => d.codigoDisciplina);
    if (ids) alterarCursadas(ids, ids.every(id => cursadas.has(id)));
  };

  const handleUndo = () => {
    if (undoInfo) aplicar(undoInfo.snapshot);
  };
  const handleUndoDismiss = useCallback(() => setUndoInfo(null), []);

  const handleToggleCursando = useCallback((id: string) => {
    if (statusMap.get(id) !== 'cursavel') return;
    const next = new Set(cursando);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    aplicar({ ...estado, cursando: next });
  }, [aplicar, estado, cursando, statusMap]);

  const setPlano = useCallback((update: React.SetStateAction<Record<string, number>>) => {
    aplicar({ ...estado, plano: typeof update === 'function' ? update(estado.plano) : update });
  }, [estado, aplicar]);

  const handleResetPlano = () => aplicar({
    plano: {}, cursadas: new Set(), cursando: new Set(), complementares: 0,
  });

  const handleComplementaresChange = (horas: number) => {
    if (Number.isFinite(horas)) {
      aplicar({ ...estado, complementares: Math.min(Math.max(Math.round(horas), 0), horasComplementares) });
    }
  };

  return {
    estado,
    aplicar,
    cursadas,
    cursando,
    handleToggleCursando,
    plano,
    setPlano,
    statusMap,
    disciplinasMap,
    dependentsMap,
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
