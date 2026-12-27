import { Modal } from './Modal';
import { useCallback, useRef, useState } from 'react';
import type { Curso, Disciplina, Status } from '../types';
import { useCursoState } from '../hooks/useCursoState';
import { useDragDrop } from '../hooks/useDragDrop';
import { useFilters } from '../hooks/useFilters';
import { useMobileDetect } from '../hooks/useMobileDetect';
import { usePrerequisiteLines } from '../hooks/usePrerequisiteLines';
import { DisciplinaDrawer } from './DisciplinaDrawer';
import { SaveButton } from './SaveButton';
import { ImportButton } from './ImportButton';
import { FilterChips } from './FilterChips';
import { MobileAccordion } from './MobileAccordion';
import { ProgressByNucleo } from './ProgressByNucleo';
import { SearchBar } from './SearchBar';
import { ThemeToggle } from './ThemeToggle';
import { UndoToast } from './UndoToast';

interface FlowchartViewProps {
  curso: Curso;
  temporario: boolean;
  onBack: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const statusLabels: Record<Status, string> = {
  cursada: 'Cursada',
  cursavel: 'Cursável',
  nao_cursavel: 'Não cursável',
};

const nucleoLabels: Record<string, string> = {
  comum: 'Núcleo Comum',
  livre: 'Núcleo Livre',
  especifico: 'Núcleo Específico',
  optativo: 'Optativo',
};

export function FlowchartView({ curso, temporario, onBack, theme, onToggleTheme }: FlowchartViewProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const isMobile = useMobileDetect();

  const {
    cursadas, estado, aplicar, plano, setPlano,
    statusMap, disciplinasMap, dependentsMap,
    progressInfo, semestreMap, semestres, hasPlano, undoInfo,
    handleDisciplinaClick, handleUndo, handleUndoDismiss,
    handleResetPlano, handleMarkSemestre,
    cursando, handleToggleCursando,
    complementares, horasComplementares, handleComplementaresChange,
  } = useCursoState(curso);

  const {
    dragOverSemestre, isDraggable,
    handleDragStart, handleDragOver, handleDragLeave,
    handleDrop, handleDragEnd,
  } = useDragDrop(disciplinasMap, setPlano, isMobile);

  const {
    lines, hoveredDisciplina, setHoveredDisciplina,
    highlightedSet, isLineHighlighted,
  } = usePrerequisiteLines(gridRef, curso, isMobile, plano);

  const {
    setSearchTerm, activeNucleos, activeStatuses,
    combinedMatches, handleToggleNucleo, handleToggleStatus,
    handleClearFilters,
  } = useFilters(curso, statusMap);

  // ─── Drawer (local UI state) ───

  const [drawerDisciplina, setDrawerDisciplina] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, codigoDisciplina: string) => {
      e.preventDefault();
      handleToggleCursando(codigoDisciplina);
    },
    [handleToggleCursando]
  );

  const handleInfoClick = useCallback(
    (e: React.MouseEvent, codigoDisciplina: string) => {
      e.stopPropagation();
      setDrawerDisciplina(codigoDisciplina);
    },
    []
  );

  const handleDrawerNavigate = useCallback((codigoDisciplina: string) => {
    setDrawerDisciplina(codigoDisciplina);
  }, []);

  // ─── Render ───

  return (
    <div className="flowchart-view">
      <div className="flowchart-header">
        <button className="back-button" onClick={onBack}>
          ← Voltar
        </button>
        <div className="flowchart-header-info">
          <h1 className="flowchart-title">{curso.nomeCurso}</h1>
          <p className="flowchart-subtitle">
            {curso.codigoCurso} · {curso.numeroSemestres} semestres · {curso.cargaHorariaTotal}h
          </p>
        </div>
        <div className="flowchart-header-actions">
          <button
            className="reset-plano-btn"
            onClick={() => setShowResetConfirm(true)}
            disabled={!hasPlano && !cursadas.size && !cursando.size && !complementares}
            title="Apaga todo o progresso e rearranjos de semestre"
          >
            ↺ Zerar progresso
          </button>
          <button
            className={`help-btn${showHelp ? ' is-active' : ''}`}
            onClick={() => setShowHelp((v) => !v)}
            aria-label="Ajuda"
            aria-expanded={showHelp}
          >
            ?
          </button>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} inline />
        </div>
      </div>

      {showHelp && (
        <div className="help-panel">
          <div className="help-panel-section">
            <p className="help-panel-heading">Interações</p>
            <ul className="help-list">
              <li><kbd className="help-key">Clique esquerdo</kbd> marcar/desmarcar como cursada</li>
              <li><kbd className="help-key">Clique direito</kbd> marcar/desmarcar "cursando agora"</li>
              <li><kbd className="help-key">Passar o mouse</kbd> destacar pré-requisitos</li>
              <li><kbd className="help-key">Clicar e arrastar</kbd> mover Livre e Optativas para outro semestre</li>
              <li><kbd className="help-key">Botão i</kbd> detalhes da disciplina</li>
            </ul>
          </div>
          <div className="help-panel-section">
            <p className="help-panel-heading">Cores</p>
            <ul className="help-legend">
              <li><span className="help-legend-dot" data-status="cursada"></span>Cursada</li>
              <li><span className="help-legend-dot" data-status="cursavel"></span>Disponível para cursar</li>
              <li><span className="help-legend-dot" data-status="nao_cursavel"></span>Bloqueada por pré-requisito</li>
              <li><span className="help-legend-dot" data-status="cursando"></span>Cursando agora</li>
            </ul>
          </div>
        </div>
      )}

      <SearchBar onSearchChange={setSearchTerm} />

      <FilterChips
        activeNucleos={activeNucleos}
        activeStatuses={activeStatuses}
        onToggleNucleo={handleToggleNucleo}
        onToggleStatus={handleToggleStatus}
        onClearFilters={handleClearFilters}
        matchCount={combinedMatches ? combinedMatches.size : null}
        totalCount={curso.disciplinas.length}
      />

      {isMobile ? (
        <MobileAccordion
          semestres={semestres}
          semestreMap={semestreMap}
          statusMap={statusMap}
          combinedMatches={combinedMatches}
          cursando={cursando}
          onDisciplinaClick={handleDisciplinaClick}
          onInfoClick={handleInfoClick}
          onContextMenu={handleContextMenu}
        />
      ) : (
        <div
          className={`flowchart-grid${hoveredDisciplina ? ' is-hovering' : ''}${combinedMatches ? ' is-searching' : ''}`}
          ref={gridRef}
          style={{ position: 'relative' }}
        >
          <svg
            className="prerequisite-lines"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          >
            {lines.map((line) => {
              const highlighted = isLineHighlighted(line);
              const handle = Math.max(10, (line.x2 - line.x1) * 0.25);
              return (
                <path
                  key={`${line.from}-${line.to}`}
                  d={`M ${line.x1} ${line.y1} C ${line.x1 + handle} ${line.y1}, ${line.x2 - handle} ${line.y2}, ${line.x2} ${line.y2}`}
                  className={`prerequisite-line${highlighted ? ' is-highlighted' : hoveredDisciplina ? ' is-dimmed' : ''}`}
                />
              );
            })}
          </svg>

          {semestres.map((sem) => {
            const discs = semestreMap.get(sem)!;
            const allCursadas = discs.every((d) => cursadas.has(d.codigoDisciplina));
            const hasCursavel = discs.some((d) => statusMap.get(d.codigoDisciplina) === 'cursavel');
            return (
              <div
                key={sem}
                className={`semester-column${dragOverSemestre === sem ? ' is-drop-target' : ''}`}
                style={{ position: 'relative', zIndex: 1, animationDelay: `${(sem - 1) * 0.06}s` }}
                onDragOver={(e) => handleDragOver(e, sem)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, sem)}
              >
                <div className="semester-header">
                  <span>{sem}º Semestre</span>
                  <button
                    className={`mark-semester-btn${allCursadas ? ' is-done' : ''}`}
                    onClick={() => handleMarkSemestre(sem)}
                    disabled={!allCursadas && !hasCursavel}
                    title={
                      allCursadas
                        ? 'Desmarcar todas'
                        : hasCursavel
                          ? 'Marcar cursáveis como cursadas'
                          : 'Nenhuma disciplina cursável'
                    }
                  >
                    {allCursadas ? '✕' : '✔'}
                  </button>
                </div>
                <div className="semester-cards">
                  {discs.map((d) => {
                    const status = statusMap.get(d.codigoDisciplina) || 'nao_cursavel';
                    const isHovered = d.codigoDisciplina === hoveredDisciplina;
                    const isHighlighted = highlightedSet.has(d.codigoDisciplina);
                    const isSearchMatch = combinedMatches ? combinedMatches.has(d.codigoDisciplina) : false;
                    const canDrag = isDraggable(d);
                    const isMoved = plano[d.codigoDisciplina] !== undefined;
                    const isCursando = cursando.has(d.codigoDisciplina);
                    return (
                      <div
                        key={d.codigoDisciplina}
                        data-disciplina={d.codigoDisciplina}
                        data-status={status}
                        data-nucleo={d.nucleo}
                        className={`discipline-card${isHovered ? ' is-hovered' : ''}${isHighlighted ? ' is-highlighted' : ''}${isSearchMatch ? ' is-search-match' : ''}${canDrag ? ' is-draggable' : ''}${isMoved ? ' is-moved' : ''}${isCursando ? ' is-cursando' : ''}`}
                        title={statusLabels[status]}
                        draggable={canDrag}
                        onDragStart={canDrag ? (e) => handleDragStart(e, d.codigoDisciplina) : undefined}
                        onDragEnd={canDrag ? handleDragEnd : undefined}
                        onContextMenu={(e) => handleContextMenu(e, d.codigoDisciplina)}
                        onMouseEnter={() => setHoveredDisciplina(d.codigoDisciplina)}
                        onMouseLeave={() => setHoveredDisciplina(null)}
                      >
                        {canDrag && <span className="drag-handle" aria-hidden="true">⠿</span>}
                        <button
                          type="button"
                          className="discipline-action"
                          aria-label={`${d.nomeDisciplina}, ${isCursando ? 'cursando' : statusLabels[status]}`}
                          aria-pressed={status === 'cursada'}
                          aria-disabled={status === 'nao_cursavel'}
                          onClick={() => handleDisciplinaClick(d.codigoDisciplina)}
                        />
                        <button
                          className="discipline-info-btn"
                          onClick={(e) => handleInfoClick(e, d.codigoDisciplina)}
                          aria-label={`Detalhes de ${d.nomeDisciplina}`}
                        >
                          i
                        </button>
                        <span className="discipline-code">{d.codigoDisciplina}</span>
                        <span className="discipline-name">{d.nomeDisciplina}</span>
                        <span className="discipline-info">
                          {d.cargaHoraria}h · {nucleoLabels[d.nucleo] || d.nucleo}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="progress-section">
        <div className="progress-label">
          <span className="progress-label-title">Progresso do Curso</span>
          <span className="progress-label-value">
            {progressInfo.completed}h / {progressInfo.total}h ·{' '}
            <span className="progress-label-percentage">{progressInfo.percentage.toFixed(1)}%</span>
          </span>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${Math.min(progressInfo.percentage, 100)}%` }}
          />
        </div>

        <ProgressByNucleo
          curso={curso}
          cursadas={cursadas}
          complementares={complementares}
          horasComplementares={horasComplementares}
          onChangeComplementares={handleComplementaresChange}
        />

        <div className="progress-header-row">
          <SaveButton curso={curso} estado={estado} temporario={temporario} />
          <ImportButton
            curso={curso}
            estado={estado}
            onImport={aplicar}
          />
        </div>
      </div>

      {undoInfo && (
        <UndoToast
          nomeDisciplina={undoInfo.nomeDisciplina}
          cascadeCount={undoInfo.cascadeCount}
          onUndo={handleUndo}
          onDismiss={handleUndoDismiss}
        />
      )}

      {drawerDisciplina && disciplinasMap.get(drawerDisciplina) && (
        <DisciplinaDrawer
          disciplina={disciplinasMap.get(drawerDisciplina)!}
          status={statusMap.get(drawerDisciplina) || 'nao_cursavel'}
          prerequisitosDisciplinas={
            (disciplinasMap.get(drawerDisciplina)!.prerequisitos || [])
              .map((code) => disciplinasMap.get(code))
              .filter((d): d is Disciplina => d !== undefined)
          }
          dependentesDisciplinas={
            (dependentsMap.get(drawerDisciplina) || [])
              .map((code) => disciplinasMap.get(code))
              .filter((d): d is Disciplina => d !== undefined)
          }
          onClose={() => setDrawerDisciplina(null)}
          onNavigate={handleDrawerNavigate}
        >
          {statusMap.get(drawerDisciplina) === 'cursavel' && (
            <button className="action-button" aria-pressed={cursando.has(drawerDisciplina)}
              onClick={() => handleToggleCursando(drawerDisciplina)}>
              {cursando.has(drawerDisciplina) ? 'Desmarcar cursando' : 'Marcar como cursando'}
            </button>
          )}
          {['livre', 'optativo'].includes(disciplinasMap.get(drawerDisciplina)!.nucleo) && (
            <label>Mover para semestre{' '}
              <select value={plano[drawerDisciplina] ?? disciplinasMap.get(drawerDisciplina)!.semestre}
                onChange={e => {
                  const destino = Number(e.target.value);
                  const novo = { ...plano };
                  if (destino === disciplinasMap.get(drawerDisciplina)!.semestre) delete novo[drawerDisciplina];
                  else novo[drawerDisciplina] = destino;
                  setPlano(novo);
                }}>
                {semestres.map(sem => <option key={sem} value={sem}>{sem}º</option>)}
              </select>
            </label>
          )}
        </DisciplinaDrawer>
      )}

      {showResetConfirm && (
        <Modal label="Zerar progresso" onClose={() => setShowResetConfirm(false)}>
          <div className="import-confirm-dialog">
            <p className="import-confirm-text">
              Isso apaga as marcações, as horas complementares e as mudanças de semestre. Essa ação não pode ser desfeita.
            </p>
            <div className="import-confirm-actions">
              <button
                className="import-confirm-btn import-confirm-cancel"
                onClick={() => setShowResetConfirm(false)}
              >
                Cancelar
              </button>
              <button
                className="import-confirm-btn import-confirm-ok"
                onClick={() => { handleResetPlano(); setShowResetConfirm(false); }}
              >
                Zerar tudo
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
