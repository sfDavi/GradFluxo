import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { normalizar, percentual, validarArquivo } from '../src/utils/progresso.ts'

const curso = JSON.parse(readFileSync(new URL('../public/cursos/bcc-17.json', import.meta.url)))
const atual = { cursadas: new Set(['IME0350']), cursando: new Set(), plano: {}, complementares: 24 }
const arquivo = { versao: '1.0', codigoCurso: curso.codigoCurso, cursadas: ['INF0284'] }
const importar = dados => validarArquivo(JSON.stringify(dados), curso, atual, 100).estado

test('rejeita histórico inválido sem substituir as cursadas', () => {
  for (const lista of [[], ['INF0287'], ['X'], ['INF0284', 'X'], [null]]) {
    assert.throws(() => importar({ ...arquivo, cursadas: lista }))
  }
  assert.throws(() => importar({ ...arquivo, codigoCurso: 'outra grade' }))
  assert.deepEqual([...atual.cursadas], ['IME0350'])
})

test('preserva complementares na versão antiga e valida o plano completo', () => {
  assert.equal(importar(arquivo).complementares, 24)
  const novo = { ...arquivo, versao: '2.0', cursando: ['INF0286'], plano: { OPT0001: 1 }, complementares: 99 }
  assert.deepEqual(importar(novo), { cursadas: new Set(['INF0284']), cursando: new Set(['INF0286']), plano: novo.plano, complementares: 99 })
  assert.throws(() => importar({ ...novo, complementares: 101 }))
  assert.throws(() => importar({ ...novo, plano: { IME0350: 2 } }))
  assert.throws(() => importar({ ...novo, cursando: ['INF0284'] }))
})

test('remove dependências indiretas e marcações incompatíveis', () => {
  const estado = normalizar(curso, { ...atual, cursadas: new Set(['INF0287', 'INF0286', 'IME0350']),
    cursando: new Set(['IME0350', 'INF0286']) })
  assert.deepEqual([...estado.cursadas], ['IME0350'])
  assert.equal(estado.cursando.size, 0)
})

test('reserva 100% para a conclusão', () => {
  assert.equal(percentual(3331, 3332), 99)
  assert.equal(percentual(3331, 3332, 1), 99.9)
  assert.equal(percentual(3332, 3332), 100)
})
