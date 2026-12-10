import type { Curso } from '../types';

/**
 * Horas de atividades complementares: o que a carga horária total exige e
 * que nenhuma disciplina cobre (extensão, estágio, atividades).
 *
 * Nos seis cursos do catálogo a soma das disciplinas por núcleo bate
 * exatamente com os quatro campos declarados, então a lacuna é sempre
 * `total − (comum + específico + livre + optativo)` — de 100 h em Ciência da
 * Computação a 512 h em Inteligência Artificial. Sem contá-la, o progresso
 * tem um teto invisível e nunca chega a 100%.
 */
export function getHorasComplementares(curso: Curso): number {
  const somaNucleos =
    curso.cargaHorariaNucleoComum +
    curso.cargaHorariaNucleoEspecifico +
    curso.cargaHorariaNucleoLivre +
    curso.cargaHorariaNucleoOptativo;

  return Math.max(0, curso.cargaHorariaTotal - somaNucleos);
}
