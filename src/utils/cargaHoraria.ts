import { read, write } from '../utils/storage';
import type { Curso } from '../types';

/**
 * Horas de atividades complementares: o que a carga horária total exige e
 * que nenhuma disciplina cobre (extensão, estágio, atividades).
 *
 * Nos seis cursos do catálogo a soma das disciplinas por núcleo bate
 * exatamente com os quatro campos declarados, então a lacuna é sempre
 * `total − (comum + específico + livre + optativo)`, de 100 h em Ciência da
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

/** Chave no localStorage das horas complementares desta grade. */
export function getComplementaresKey(codigoCurso: string): string {
  return `gradfluxo-complementares-${codigoCurso}`;
}

/**
 * Horas complementares salvas, já validadas contra o teto da grade. Um valor
 * corrompido, negativo ou acima do teto vira 0 ou o teto, nunca um número que
 * estoure o progresso. Quem mostra progresso precisa ler por aqui: a tela de
 * seleção e o fluxograma têm que chegar ao mesmo percentual.
 */
export function loadComplementares(codigoCurso: string, max: number): number {
  try {
    const stored = read(getComplementaresKey(codigoCurso));
    if (stored) {
      const horas = Number(stored);
      if (Number.isFinite(horas)) {
        return Math.min(Math.max(Math.round(horas), 0), max);
      }
    }
  } catch {
    // localStorage bloqueado ou dado corrompido
  }
  return 0;
}

export function saveComplementares(codigoCurso: string, horas: number): void {
  if (horas <= 0) {
    write(getComplementaresKey(codigoCurso), null);
  } else {
    write(getComplementaresKey(codigoCurso), String(horas));
  }
}

/**
 * Passo do slider. 8 h é a granularidade natural das cargas do catálogo, mas
 * o passo precisa dividir o requisito: num input range o fim da régua só é
 * alcançável se `max` for múltiplo de `step`. Ciência da Computação exige
 * 100 h, e com passo de 8 arrastar até o fim pararia em 96, sem como fechar
 * o requisito pelo arrasto ou pela tecla End. Por isso o passo cai para o
 * maior divisor disponível.
 */
export function getPassoComplementares(horasComplementares: number): number {
  for (const passo of [8, 4, 2]) {
    if (horasComplementares % passo === 0) return passo;
  }
  return 1;
}
