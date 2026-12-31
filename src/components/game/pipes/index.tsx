"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import shared from "@/app/page.module.css";
import { siteConfig } from "@/data/site";
import {
  DEFAULT_DIFFICULTY,
  DIFFICULTY_RULES,
  INITIAL_SEED,
  computeFlow,
  createPuzzle,
  createSeededRandom,
  getBasePorts,
  getPorts,
  isDifficultyId,
  rotatePipe,
  type DifficultyId,
  type Direction,
  type PipeCell,
  type PipeShape,
  type Puzzle,
} from "./logic";
import styles from "./pipes.module.css";

const game = siteConfig.pipes;
const INITIAL_DIFFICULTY: DifficultyId = isDifficultyId(game.defaultDifficulty)
  ? game.defaultDifficulty
  : DEFAULT_DIFFICULTY;
const SHAPE_LABELS: Record<PipeShape, string> = game.shapes;

const PORT_POINTS: Record<Direction, string> = {
  up: "50 0",
  right: "100 50",
  down: "50 100",
  left: "0 50",
};

function fillTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  );
}

function pipePath(ports: Direction[]) {
  return ports.map((direction) => `M50 50 L${PORT_POINTS[direction]}`).join(" ");
}

function difficultyLabel(id: DifficultyId) {
  return game.presets.find((preset) => preset.id === id)?.label ?? id;
}

function PipeGlyph({ cell }: { cell: PipeCell }) {
  if (cell.kind === "pipe" && cell.shape) {
    // Draw the unrotated shape here; the wrapper below applies rotation × 90°.
    // Rotating the SVG paths here as well would display 180° per click.
    const basePath = pipePath(getBasePorts(cell.shape));
    return (
      <span
        className={styles.pipeRotator}
        style={{ "--rotation": `${cell.rotation * 90}deg` } as CSSProperties}
      >
        <svg
          className={styles.pipeSvg}
          viewBox="0 0 100 100"
          aria-hidden="true"
          focusable="false"
        >
          <path className={styles.pipeOutline} d={basePath} />
          <path className={styles.pipeBody} d={basePath} />
          <path className={styles.pipeGloss} d={basePath} />
        </svg>
      </span>
    );
  }

  const path = pipePath(getPorts(cell));

  return (
    <span className={styles.endpointIcon}>
      <svg
        className={styles.pipeSvg}
        viewBox="0 0 100 100"
        aria-hidden="true"
        focusable="false"
      >
        <path className={styles.pipeOutline} d={path} />
        <path className={styles.pipeBody} d={path} />
        <path className={styles.pipeGloss} d={path} />
        {cell.kind === "source" ? (
          <>
            <rect className={styles.sourceHub} x="29" y="29" width="42" height="42" />
            <rect className={styles.hubInset} x="33.5" y="33.5" width="33" height="33" />
            <text
              className={styles.sourceMark}
              x="50"
              y="50.5"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {game.marks.source}
            </text>
          </>
        ) : (
          <>
            <rect className={styles.sinkHub} x="29" y="29" width="42" height="42" />
            <rect className={styles.hubInset} x="33.5" y="33.5" width="33" height="33" />
            <text
              className={styles.sinkMark}
              x="50"
              y="50.5"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {game.marks.sink}
            </text>
          </>
        )}
      </svg>
    </span>
  );
}

export default function PipesGame() {
  const [puzzle, setPuzzle] = useState<Puzzle>(() =>
    createPuzzle(INITIAL_DIFFICULTY, createSeededRandom(INITIAL_SEED)),
  );
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);
  const winActionRef = useRef<HTMLButtonElement>(null);

  const rule = DIFFICULTY_RULES[puzzle.difficulty];
  const flow = computeFlow(puzzle);
  const presetSummary =
    game.presets.find((preset) => preset.id === puzzle.difficulty)?.summary ?? "";

  useEffect(() => {
    if (showWin) winActionRef.current?.focus();
  }, [showWin]);

  const focusFirstPipe = () => {
    const first = gridRef.current?.querySelector<HTMLButtonElement>(
      'button[data-kind="pipe"]:not(:disabled)',
    );
    (first ?? gridRef.current)?.focus({ preventScroll: true });
  };

  const startNewGame = () => {
    const nextPuzzle = createPuzzle(puzzle.difficulty);
    setPuzzle(nextPuzzle);
    setMoves(0);
    setSolved(false);
    setShowWin(false);
    setAnnouncement(
      fillTemplate(game.messages.started, {
        difficulty: difficultyLabel(nextPuzzle.difficulty),
      }),
    );
    focusFirstPipe();
  };

  const handleDifficultyChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextDifficulty = event.target.value;
    if (
      !isDifficultyId(nextDifficulty) ||
      nextDifficulty === puzzle.difficulty
    ) {
      return;
    }

    const nextPuzzle = createPuzzle(nextDifficulty);
    setPuzzle(nextPuzzle);
    setMoves(0);
    setSolved(false);
    setShowWin(false);
    setAnnouncement(
      fillTemplate(game.messages.started, {
        difficulty: difficultyLabel(nextDifficulty),
      }),
    );
  };

  const handleRotate = (cellId: number) => {
    if (solved) return;

    const cell = puzzle.cells.find((item) => item.id === cellId);
    if (!cell || cell.kind !== "pipe" || !cell.shape) return;

    const nextPuzzle = rotatePipe(puzzle, cellId);
    if (nextPuzzle === puzzle) return;

    const nextFlow = computeFlow(nextPuzzle);
    const nextMoves = moves + 1;
    setPuzzle(nextPuzzle);
    setMoves(nextMoves);

    if (nextFlow.reachedSink) {
      setSolved(true);
      setShowWin(true);
      setAnnouncement(
        fillTemplate(game.messages.win, {
          turns: String(nextMoves),
          flow: String(nextFlow.count),
        }),
      );
    } else {
      setAnnouncement(
        fillTemplate(game.messages.rotated, {
          row: String(cell.row + 1),
          col: String(cell.col + 1),
          shape: SHAPE_LABELS[cell.shape],
          flow: String(nextFlow.count),
        }),
      );
    }
  };

  const viewBoard = () => {
    setShowWin(false);
    setAnnouncement(game.messages.viewing);
    gridRef.current?.focus({ preventScroll: true });
  };

  return (
    <section
      className={`${shared.section} ${styles.gameSection}`}
      aria-labelledby="pipes-title"
    >
      <header className={styles.gameHeader}>
        <p className={`${shared.eyebrow} ${styles.gameEyebrow}`}>
          <span className={shared.eyebrowLine} aria-hidden="true" />
          {game.eyebrow}
        </p>
        <div className={styles.gameHeadRow}>
          <h1
            className={`${shared.sectionTitle} ${styles.gameTitle}`}
            id="pipes-title"
          >
            <span className={shared.titleLatin}>{game.titleLatin}</span>{" "}
            <span className={`${shared.titleCn} ${shared.accentOrange}`}>
              {game.titleCn}
            </span>
          </h1>
          <p className={`${shared.sectionLead} ${styles.gameLead}`}>
            {game.intro}
          </p>
        </div>
      </header>

      <div className={styles.arena}>
        <div className={styles.toolbar}>
          <p className={styles.terminal}>
            <span className={styles.terminalDot} aria-hidden="true" />
            {game.terminal}
          </p>

          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>
                <span className={styles.statEn}>{game.stats.turns.en} / </span>
                {game.stats.turns.zh}
              </dt>
              <dd>{moves}</dd>
            </div>
            <div className={styles.stat}>
              <dt>
                <span className={styles.statEn}>{game.stats.flow.en} / </span>
                {game.stats.flow.zh}
              </dt>
              <dd>
                {flow.count}
                <span className={styles.statTotal}>/{puzzle.cells.length}</span>
              </dd>
            </div>
          </dl>

          <button
            type="button"
            className={styles.restart}
            onClick={startNewGame}
          >
            {game.restart}
          </button>
        </div>

        <div className={styles.settings}>
          <p className={styles.settingsLabel}>{game.settingsLabel}</p>
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="pipes-difficulty">
              {game.difficultyLabel}
            </label>
            <span className={styles.selectWrap}>
              <select
                id="pipes-difficulty"
                className={styles.select}
                value={puzzle.difficulty}
                onChange={handleDifficultyChange}
              >
                {game.presets.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
              <span className={styles.selectArrow} aria-hidden="true">
                ▾
              </span>
            </span>
          </div>
          <p className={styles.settingsSummary}>{presetSummary}</p>
        </div>

        <p id="pipes-help" className={styles.srOnly}>
          {game.boardHelp}
        </p>

        <div className={styles.boardWrap}>
          <div
            className={styles.boardFrame}
            style={
              {
                "--cols": rule.cols,
                "--board-max": `${rule.boardMax}px`,
              } as CSSProperties
            }
          >
            <div
              ref={gridRef}
              className={styles.board}
              role="group"
              aria-label={`${game.boardLabel}，${rule.cols}×${rule.rows}`}
              aria-describedby="pipes-help"
              tabIndex={-1}
            >
              {puzzle.cells.map((cell) => {
                const isFlowing = flow.flowedIds.has(cell.id);
                const cellClass = `${styles.cell} ${
                  isFlowing ? styles.cellFlowing : ""
                }`;

                if (cell.kind === "pipe") {
                  return (
                    <button
                      key={cell.id}
                      type="button"
                      className={cellClass}
                      disabled={solved}
                      onClick={() => handleRotate(cell.id)}
                      aria-label={`第 ${cell.row + 1} 行第 ${cell.col + 1} 列，${
                        cell.shape ? SHAPE_LABELS[cell.shape] : ""
                      }，点击顺时针旋转`}
                      data-cell-id={cell.id}
                      data-kind="pipe"
                      data-shape={cell.shape}
                    >
                      <PipeGlyph cell={cell} />
                    </button>
                  );
                }

                return (
                  <div
                    key={cell.id}
                    className={`${cellClass} ${styles.cellTerminal} ${
                      cell.kind === "source"
                        ? styles.cellSource
                        : styles.cellSink
                    }`}
                    role="img"
                    aria-label={
                      cell.kind === "source"
                        ? game.endpoints.source
                        : game.endpoints.sink
                    }
                    data-cell-id={cell.id}
                    data-kind={cell.kind}
                    data-port={cell.port}
                  >
                    <PipeGlyph cell={cell} />
                  </div>
                );
              })}
            </div>

            {showWin ? (
              <div
                className={styles.overlay}
                role="dialog"
                aria-modal="true"
                aria-labelledby="pipes-result-title"
              >
                <p className={styles.overlayTag}>{game.overlay.tag}</p>
                <h2 className={styles.overlayTitle} id="pipes-result-title">
                  {game.overlay.title}
                </h2>
                <p className={styles.overlayText}>{game.overlay.text}</p>
                <p className={styles.overlayStats}>
                  {fillTemplate(game.overlay.stats, {
                    turns: String(moves),
                    flow: String(flow.count),
                  })}
                </p>
                <div className={styles.overlayActions}>
                  <button
                    ref={winActionRef}
                    type="button"
                    className={styles.primaryButton}
                    onClick={startNewGame}
                  >
                    {game.overlay.again}
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={viewBoard}
                  >
                    {game.overlay.view}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className={styles.arenaFooter}>
          {solved && !showWin ? (
            <div className={styles.success}>
              <p className={styles.successText}>
                <span className={styles.successMark} aria-hidden="true">
                  ✓
                </span>
                {game.solvedLabel}
                <span className={styles.successMeta}>
                  {fillTemplate(game.overlay.stats, {
                    turns: String(moves),
                    flow: String(flow.count),
                  })}
                </span>
              </p>
              <button
                type="button"
                className={styles.again}
                onClick={startNewGame}
              >
                {game.overlay.again}
                <span className={styles.againArrow} aria-hidden="true">
                  →
                </span>
              </button>
            </div>
          ) : (
            <p className={styles.hint}>
              <span aria-hidden="true">&gt;</span> {game.hint}
            </p>
          )}
        </div>

        <p className={styles.srOnly} role="status" aria-live="polite">
          {announcement}
        </p>
      </div>

      <div className={styles.guide}>
        <p className={styles.guideLabel}>{game.rulesLabel}</p>
        <ol className={styles.rules}>
          {game.rules.map((ruleItem, index) => (
            <li key={ruleItem}>
              <span className={styles.ruleIndex} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{ruleItem}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
