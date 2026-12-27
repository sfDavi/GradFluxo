import type { Curso } from '../types';

export interface Progresso {
  cursadas: Set<string>;
  cursando: Set<string>;
  plano: Record<string, number>;
  complementares: number;
}

export function percentual(feitas: number, total: number, casas = 0) {
  if (total <= 0) return 0;
  if (feitas >= total) return 100;
  const escala = 10 ** casas;
  return Math.min(Math.round(feitas / total * 100 * escala), 100 * escala - 1) / escala;
}

export function normalizar(curso: Curso, estado: Progresso): Progresso {
  const cursadas = new Set<string>();
  const cursando = new Set<string>();
  const plano: Record<string, number> = {};
  const semestres = new Set(curso.disciplinas.map(d => d.semestre));
  // Aceita cada disciplina somente depois de validar todos os antecessores.
  let anterior;
  do {
    anterior = cursadas.size;
    for (const d of curso.disciplinas) {
      if (estado.cursadas.has(d.codigoDisciplina) && d.prerequisitos.every(p => cursadas.has(p))) {
        cursadas.add(d.codigoDisciplina);
      }
    }
  } while (anterior !== cursadas.size);

  for (const d of curso.disciplinas) {
    const id = d.codigoDisciplina;
    if (estado.cursando.has(id) && !cursadas.has(id) && d.prerequisitos.every(p => cursadas.has(p))) {
      cursando.add(id);
    }
    const destino = estado.plano[id];
    if ((d.nucleo === 'livre' || d.nucleo === 'optativo') && semestres.has(destino) && destino !== d.semestre) {
      plano[id] = destino;
    }
  }
  return { ...estado, cursadas, cursando, plano };
}

function codigos(lista: unknown) {
  if (!Array.isArray(lista) || !lista.every(c => typeof c === 'string')) {
    throw new Error('Lista de disciplinas inválida.');
  }
  return new Set<string>(lista);
}

export function validarArquivo(texto: string, curso: Curso, atual: Progresso, teto: number) {
  const dados = JSON.parse(texto);
  if (!dados || !['1.0', '2.0'].includes(dados.versao) || dados.codigoCurso !== curso.codigoCurso) {
    throw new Error('Confira a versão do arquivo e selecione a grade de origem.');
  }
  const legado = dados.versao === '1.0';
  const cursadas = codigos(dados.cursadas);
  const cursando = legado ? atual.cursando : codigos(dados.cursando);
  const plano = legado ? atual.plano : dados.plano;
  const complementares = legado ? atual.complementares : dados.complementares;
  if (!plano || typeof plano !== 'object' || Array.isArray(plano) ||
      !Number.isInteger(complementares) || complementares < 0 || complementares > teto) {
    throw new Error('Plano ou horas complementares inválidos.');
  }
  const estado = normalizar(curso, { cursadas, cursando, plano, complementares });
  if (estado.cursadas.size !== cursadas.size || (!legado && estado.cursando.size !== cursando.size) ||
      Object.keys(estado.plano).length !== Object.keys(plano).length) {
    throw new Error('Confira os códigos, pré-requisitos e semestres do arquivo.');
  }
  if (!cursadas.size && (legado || (!cursando.size && !complementares && !Object.keys(plano).length))) {
    throw new Error('O arquivo não contém progresso para importar.');
  }
  return { estado, legado };
}
