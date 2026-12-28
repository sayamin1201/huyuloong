"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import shared from "@/app/page.module.css";
import { siteConfig } from "@/data/site";
import {
  BOARD_SIZE,
  INITIAL_SEED,
  WIN_VALUE,
  createInitialState,
  createSeededRandom,
  getMaxTile,
  isGameOver,
  move,
  type Direction,
  type GameState,
} from "./logic";
import styles from "./2048.module.css";

const game = siteConfig.game2048;
const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
const SWIPE_THRESHOLD = 24;
const BEST_SCORE_KEY = "huyuloong:2048:best";

const KEY_DIRECTIONS: Record<string, Direction | undefined> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};

const DIRECTION_NAMES: Record<Direction, string> = game.directions;

let cachedBestScore: number | null = null;
const bestScoreListeners = new Set<() => void>();

function subscribeBestScore(listener: () => void) {
  bestScoreListeners.add(listener);
  return () => {
    bestScoreListeners.delete(listener);
  };
}

function getBestScoreSnapshot() {
  if (cachedBestScore !== null) return cachedBestScore;

  if (typeof window === "undefined") return 0;

  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    cachedBestScore = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    // localStorage can be unavailable (private mode, blocked storage, etc.).
    cachedBestScore = 0;
  }

  return cachedBestScore;
}

function getServerBestScore() {
  return 0;
}

function saveBestScore(value: number) {
  if (value <= getBestScoreSnapshot()) return;

  cachedBestScore = value;
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(value));
  } catch {
    // The in-memory best score still works when persistence is unavailable.
  }

  for (const listener of bestScoreListeners) listener();
}

function fillTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  );
}

function tileTier(value: number) {
  return value > WIN_VALUE ? "super" : String(value);
}

function digitClass(value: number) {
  const digits = String(value).length;
  if (digits <= 2) return styles.digits2;
  if (digits === 3) return styles.digits3;
  if (digits === 4) return styles.digits4;
  return styles.digits5;
}

export default function Game2048() {
  const [state, setState] = useState<GameState>(() =>
    createInitialState(createSeededRandom(INITIAL_SEED)),
  );
  const [announcement, setAnnouncement] = useState("");
  const [sessionBest, setSessionBest] = useState(0);
  const [scoreGain, setScoreGain] = useState<{
    value: number;
    key: number;
  } | null>(null);
  const gainKeyRef = useRef(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const overlayActionRef = useRef<HTMLButtonElement>(null);
  const pointerStartRef = useRef<{
    id: number;
    x: number;
    y: number;
  } | null>(null);

  const storedBest = useSyncExternalStore(
    subscribeBestScore,
    getBestScoreSnapshot,
    getServerBestScore,
  );
  const bestScore = Math.max(storedBest, sessionBest);
  const maxTile = getMaxTile(state.tiles);
  const isOver = isGameOver(state.tiles);
  const overlay: "win" | "over" | null =
    state.hasWon && !state.keepPlaying ? "win" : isOver ? "over" : null;

  useEffect(() => {
    if (overlay) overlayActionRef.current?.focus();
  }, [overlay]);

  const performMove = (direction: Direction) => {
    if (overlay) return;

    const result = move(state, direction);
    if (!result.moved) return;

    const nextScore = result.state.score;
    setState(result.state);

    if (nextScore > bestScore) {
      setSessionBest(nextScore);
      saveBestScore(nextScore);
    }

    if (result.scoreGained > 0) {
      gainKeyRef.current += 1;
      setScoreGain({ value: result.scoreGained, key: gainKeyRef.current });
    } else {
      setScoreGain(null);
    }

    const merges =
      result.mergedValues.length > 0
        ? fillTemplate(game.messages.merged, {
            values: result.mergedValues.join("、"),
          })
        : "";
    let message = fillTemplate(game.messages.moved, {
      direction: DIRECTION_NAMES[direction],
      merges,
      score: String(nextScore),
    });

    if (result.reachedWin) {
      message += game.messages.win;
    } else if (isGameOver(result.state.tiles)) {
      message += fillTemplate(game.messages.over, {
        score: String(nextScore),
      });
    }

    setAnnouncement(message);
  };

  const startNewGame = () => {
    setState(createInitialState());
    setAnnouncement(game.messages.started);
    setScoreGain(null);
    pointerStartRef.current = null;
    boardRef.current?.focus({ preventScroll: true });
  };

  const continueAfterWin = () => {
    const nextOver = isGameOver(state.tiles);
    setState((previous) =>
      previous.hasWon ? { ...previous, keepPlaying: true } : previous,
    );
    setAnnouncement(
      nextOver
        ? fillTemplate(game.messages.over, { score: String(state.score) })
        : game.messages.continued,
    );
    boardRef.current?.focus({ preventScroll: true });
  };

  // Re-attach on every render so the listener always sees the latest state.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      ) {
        return;
      }

      const key =
        event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const direction = KEY_DIRECTIONS[key];
      if (!direction || overlay) return;

      event.preventDefault();
      performMove(direction);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (overlay) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    pointerStartRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is best-effort; real mouse/touch pointers support it.
    }
    event.currentTarget.focus({ preventScroll: true });
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    if (!start || start.id !== event.pointerId) return;

    pointerStartRef.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      performMove(dx > 0 ? "right" : "left");
    } else {
      performMove(dy > 0 ? "down" : "up");
    }
  };

  const handlePointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerStartRef.current?.id === event.pointerId) {
      pointerStartRef.current = null;
    }
  };

  return (
    <section
      className={`${shared.section} ${styles.gameSection}`}
      aria-labelledby="game2048-title"
    >
      <header className={styles.gameHeader}>
        <p className={`${shared.eyebrow} ${styles.gameEyebrow}`}>
          <span className={shared.eyebrowLine} aria-hidden="true" />
          {game.eyebrow}
        </p>
        <div className={styles.gameHeadRow}>
          <h1
            className={`${shared.sectionTitle} ${styles.gameTitle}`}
            id="game2048-title"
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
                <span className={styles.statEn}>{game.stats.score.en} / </span>
                {game.stats.score.zh}
              </dt>
              <dd>{state.score}</dd>
              {scoreGain ? (
                <span
                  key={scoreGain.key}
                  className={styles.scoreGain}
                  aria-hidden="true"
                >
                  +{scoreGain.value}
                </span>
              ) : null}
            </div>
            <div className={styles.stat}>
              <dt>
                <span className={styles.statEn}>{game.stats.best.en} / </span>
                {game.stats.best.zh}
              </dt>
              <dd>{bestScore}</dd>
            </div>
            <div className={styles.stat}>
              <dt>
                <span className={styles.statEn}>{game.stats.moves.en} / </span>
                {game.stats.moves.zh}
              </dt>
              <dd>{state.moves}</dd>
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

        <div className={styles.boardWrap}>
          <div className={styles.boardFrame}>
            <div
              ref={boardRef}
              className={styles.board}
              role="group"
              aria-label={`${game.boardLabel}，当前最大方块 ${maxTile}`}
              aria-describedby="game2048-hint"
              tabIndex={0}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
            >
              <div className={styles.cellGrid} aria-hidden="true">
                {Array.from({ length: CELL_COUNT }, (_, index) => (
                  <div className={styles.cell} key={index} />
                ))}
              </div>
              <div className={styles.tileLayer} aria-hidden="true">
                {state.tiles.map((tile) => (
                  <div
                    key={tile.id}
                    className={`${styles.tile} ${
                      tile.animation === "new"
                        ? styles.tileNew
                        : tile.animation === "merged"
                          ? styles.tileMerged
                          : ""
                    }`}
                    data-value={tileTier(tile.value)}
                    style={
                      {
                        "--row": tile.row,
                        "--col": tile.col,
                      } as CSSProperties
                    }
                  >
                    <div
                      className={`${styles.tileFace} ${digitClass(tile.value)}`}
                    >
                      {tile.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {overlay === "win" ? (
              <div
                className={styles.overlay}
                role="dialog"
                aria-modal="true"
                aria-labelledby="game2048-overlay-title"
              >
                <p className={styles.overlayTag}>{game.overlay.winTag}</p>
                <h2
                  className={`${styles.overlayTitle} ${styles.overlayWin}`}
                  id="game2048-overlay-title"
                >
                  {game.overlay.winTitle}
                </h2>
                <p className={styles.overlayText}>{game.overlay.winText}</p>
                <div className={styles.overlayActions}>
                  <button
                    ref={overlayActionRef}
                    type="button"
                    className={styles.primaryButton}
                    onClick={continueAfterWin}
                  >
                    {game.overlay.winContinue}
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={startNewGame}
                  >
                    {game.overlay.winAgain}
                  </button>
                </div>
              </div>
            ) : null}

            {overlay === "over" ? (
              <div
                className={styles.overlay}
                role="dialog"
                aria-modal="true"
                aria-labelledby="game2048-overlay-title"
              >
                <p className={styles.overlayTag}>{game.overlay.overTag}</p>
                <h2
                  className={styles.overlayTitle}
                  id="game2048-overlay-title"
                >
                  {game.overlay.overTitle}
                </h2>
                <p className={styles.overlayText}>{game.overlay.overText}</p>
                <p className={styles.overlayScore}>
                  {fillTemplate(game.overlay.overScore, {
                    score: String(state.score),
                    best: String(bestScore),
                  })}
                </p>
                <div className={styles.overlayActions}>
                  <button
                    ref={overlayActionRef}
                    type="button"
                    className={styles.primaryButton}
                    onClick={startNewGame}
                  >
                    {game.overlay.again}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className={styles.arenaFooter}>
          <p className={styles.hint} id="game2048-hint">
            <span aria-hidden="true">&gt;</span> {game.hint}
          </p>
        </div>

        <p className={styles.srOnly} role="status" aria-live="polite">
          {announcement}
        </p>
      </div>

      <div className={styles.guide}>
        <p className={styles.guideLabel}>{game.rulesLabel}</p>
        <ol className={styles.rules}>
          {game.rules.map((rule, index) => (
            <li key={rule}>
              <span className={styles.ruleIndex} aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
