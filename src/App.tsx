import { useEffect, useState } from 'react'
import type { Curso } from './types'
import { loadCursos } from './utils/loadCursos'
import { read, storageFailed, write } from './utils/storage'
import { CourseSelection } from './components/CourseSelection'
import { FlowchartView } from './components/FlowchartView'
import { useTheme } from './hooks/useTheme'
import './App.css'

const ultimaGrade = 'gradfluxo-ultima-grade'

function App() {
  const { theme, toggleTheme } = useTheme()
  const [catalogo, setCatalogo] = useState<Awaited<ReturnType<typeof loadCursos>> | null>(null)
  const [selectedCurso, setSelectedCurso] = useState<Curso | null>(null)
  const [tentativa, setTentativa] = useState(0)
  const [temporario, setTemporario] = useState(storageFailed)

  useEffect(() => {
    const avisar = () => setTemporario(true)
    window.addEventListener('gradfluxo-storage-error', avisar)
    const controller = new AbortController()
    loadCursos(controller.signal).then(resultado => {
      if (controller.signal.aborted) return
      const codigo = read(ultimaGrade)
      setSelectedCurso(resultado.cursos.find(c => c.codigoCurso === codigo) ?? null)
      setCatalogo(resultado)
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogo({ cursos: [], incompleto: true })
    })
    return () => {
      controller.abort()
      window.removeEventListener('gradfluxo-storage-error', avisar)
    }
  }, [tentativa])

  function selecionar(curso: Curso | null) {
    write(ultimaGrade, curso?.codigoCurso ?? null)
    setSelectedCurso(curso)
  }

  return (
    <>
      {temporario && <p className="app-notice" role="alert">
        O navegador não conseguiu guardar os dados. Baixe uma cópia antes de sair.
      </p>}
      {!catalogo && <p className="app-notice" role="status">Carregando grades…</p>}
      {catalogo?.incompleto && !selectedCurso && <div className="app-notice" role="alert">
        Algumas grades estão indisponíveis.{' '}
        <button className="action-button" onClick={() => {
          setCatalogo(null)
          setTentativa(t => t + 1)
        }}>Tentar novamente</button>
      </div>}
      {selectedCurso ? (
        <FlowchartView key={selectedCurso.codigoCurso} curso={selectedCurso} temporario={temporario}
          onBack={() => selecionar(null)} theme={theme} onToggleTheme={toggleTheme} />
      ) : catalogo && catalogo.cursos.length > 0 && (
        <CourseSelection cursos={catalogo.cursos} onSelectCurso={selecionar}
          theme={theme} onToggleTheme={toggleTheme} />
      )}
    </>
  )
}

export default App
