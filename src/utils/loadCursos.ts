import type { Curso } from '../types';

async function carregar(nome: string, signal: AbortSignal) {
  const response = await fetch('/cursos/' + nome, { signal });
  if (!response.ok) throw new Error(nome);
  return response.json();
}

export async function loadCursos(signal: AbortSignal) {
  const nomes: string[] = await carregar('index.json', signal);
  const resultados = await Promise.allSettled(nomes.map(async nome => {
    const curso: Curso = await carregar(nome, signal);
    if (typeof curso.codigoCurso !== 'string' || typeof curso.nomeCurso !== 'string' ||
        !Array.isArray(curso.disciplinas) || !curso.disciplinas.length ||
        !curso.disciplinas.every(d => typeof d.codigoDisciplina === 'string' &&
          typeof d.nomeDisciplina === 'string' && Array.isArray(d.prerequisitos) &&
          Number.isInteger(d.semestre) && Number.isFinite(d.cargaHoraria))) {
      throw new Error(nome);
    }
    return curso;
  }));
  const cursos = resultados.flatMap(r => r.status === 'fulfilled' ? [r.value] : []);
  return { cursos, incompleto: cursos.length !== nomes.length || !cursos.length };
}
