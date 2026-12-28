"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import shared from "@/app/page.module.css";
import { siteConfig } from "@/data/site";
import styles from "./memory-match.module.css";

const game = siteConfig.memory;
const MAX_TYPES = game.symbols.length;
const MISMATCH_DELAY_MS = 900;
const INITIAL_SEED = 0x2f6e2b1;
const INITIAL_PRESET =
  game.presets.find((preset) => preset.id === game.defaults.presetId) ??
  game.presets[0];

type SymbolInfo = (typeof game.symbols)[number];
type Tone = SymbolInfo["tone"];
type Preset = (typeof game.presets)[number];
type GameSettings = {
  presetId: string;
  cols: number;
  rows: number;
  mobileCols: number;
  maxWidth: number;
  typeCount: number;
};
type Board = {
  /** Card ids in shuffled display order. */
  order: number[];
  /** Symbol/type index keyed by card id. */
  typeByCardId: number[];
};

const INITIAL_SETTINGS: GameSettings = {
  presetId: INITIAL_PRESET.id,
  cols: INITIAL_PRESET.cols,
  rows: INITIAL_PRESET.rows,
  mobileCols: INITIAL_PRESET.mobileCols,
  maxWidth: INITIAL_PRESET.maxWidth,
  typeCount: Math.min(
    game.defaults.typeCount,
    MAX_TYPES,
    (INITIAL_PRESET.cols * INITIAL_PRESET.rows) / 2,
  ),
};

const toneClasses: Record<Tone, string | undefined> = {
  orange: shared.toneOrange,
  teal: shared.toneTeal,
  pink: shared.tonePink,
  lime: shared.toneLime,
  amber: shared.toneAmber,
};

function createSeededRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function maxTypesFor(settings: Pick<GameSettings, "cols" | "rows">) {
  return Math.max(
    1,
    Math.min(MAX_TYPES, Math.floor((settings.cols * settings.rows) / 2)),
  );
}

/**
 * A type may own several pairs. Pairs are shared out as evenly as possible and
 * every type always gets an even number of cards, so any two cards of the same
 * type can be matched together.
 */
function buildBoard(
  seed: number,
  totalCards: number,
  typeCount: number,
): Board {
  const totalPairs = totalCards / 2;
  const basePairs = Math.floor(totalPairs / typeCount);
  const extraPairs = totalPairs % typeCount;
  const typeByCardId: number[] = [];

  for (let type = 0; type < typeCount; type += 1) {
    const cardCount = (basePairs + (type < extraPairs ? 1 : 0)) * 2;
    for (let count = 0; count < cardCount; count += 1) {
      typeByCardId.push(type);
    }
  }

  const order = Array.from({ length: typeByCardId.length }, (_, id) => id);
  const random = createSeededRandom(seed);

  for (let index = order.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    const current = order[index];
    order[index] = order[target];
    order[target] = current;
  }

  return { order, typeByCardId };
}

/** Read the wall clock only from event handlers and timers, never during render. */
function readTimestamp() {
  return Date.now();
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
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

export default function MemoryGame() {
  const [settings, setSettings] = useState<GameSettings>(INITIAL_SETTINGS);
  const [seed, setSeed] = useState(INITIAL_SEED);
  const board = useMemo(
    () => buildBoard(seed, settings.cols * settings.rows, settings.typeCount),
    [seed, settings.cols, settings.rows, settings.typeCount],
  );
  const [openIds, setOpenIds] = useState<number[]>([]);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const startedAtRef = useRef<number | null>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);

  const totalCards = settings.cols * settings.rows;
  const totalPairs = totalCards / 2;
  const matchedPairs = matchedIds.length / 2;
  const maxTypes = maxTypesFor(settings);
  const typeOptions = Array.from({ length: maxTypes }, (_, index) => index + 1);
  const summaryText = fillTemplate(game.settings.summary, {
    cards: String(totalCards),
    pairs: String(totalPairs),
    types: String(settings.typeCount),
  });

  useEffect(() => {
    if (!hasStarted || isWon) return;

    const timer = window.setInterval(() => {
      const startedAt = startedAtRef.current;
      if (startedAt !== null) {
        setElapsed(Math.floor((readTimestamp() - startedAt) / 1000));
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [hasStarted, isWon]);

  useEffect(() => {
    if (openIds.length !== 2) return;

    const [firstId, secondId] = openIds;
    if (board.typeByCardId[firstId] === board.typeByCardId[secondId]) return;

    const timer = window.setTimeout(() => {
      setOpenIds([]);
      setAnnouncement(game.messages.noMatch);
    }, MISMATCH_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [openIds, board]);

  useEffect(() => {
    if (isWon) {
      resultTitleRef.current?.focus();
    }
  }, [isWon]);

  const handleCardClick = (cardId: number) => {
    if (
      isWon ||
      openIds.length === 2 ||
      openIds.includes(cardId) ||
      matchedIds.includes(cardId)
    ) {
      return;
    }

    const symbol = game.symbols[board.typeByCardId[cardId]];

    if (openIds.length === 0) {
      if (!hasStarted || startedAtRef.current === null) {
        startedAtRef.current = readTimestamp();
        setHasStarted(true);
        setElapsed(0);
      }

      setOpenIds([cardId]);
      setAnnouncement(
        fillTemplate(game.messages.flipped, { label: symbol.label }),
      );
      return;
    }

    const firstId = openIds[0];
    const firstSymbol = game.symbols[board.typeByCardId[firstId]];
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    // Two consecutive cards match when they share a type, regardless of which
    // pair "copy" they belong to.
    if (board.typeByCardId[firstId] === board.typeByCardId[cardId]) {
      const nextMatchedIds = [...matchedIds, firstId, cardId];
      setMatchedIds(nextMatchedIds);
      setOpenIds([]);

      if (nextMatchedIds.length === board.order.length) {
        const startedAt = startedAtRef.current ?? readTimestamp();
        const finalSeconds = Math.floor(
          (readTimestamp() - startedAt) / 1000,
        );
        setElapsed(finalSeconds);
        setIsWon(true);
        setAnnouncement(
          fillTemplate(game.messages.won, {
            moves: String(nextMoves),
            time: formatTime(finalSeconds),
          }),
        );
      } else {
        setAnnouncement(
          fillTemplate(game.messages.matched, { label: symbol.label }),
        );
      }
      return;
    }

    setOpenIds([firstId, cardId]);
    setAnnouncement(
      fillTemplate(game.messages.shown, {
        first: firstSymbol.label,
        second: symbol.label,
      }),
    );
  };

  const startNewGame = (nextSettings: GameSettings = settings) => {
    setSettings(nextSettings);
    setSeed(Math.floor(Math.random() * 0xffffffff));
    setOpenIds([]);
    setMatchedIds([]);
    setMoves(0);
    setElapsed(0);
    setHasStarted(false);
    setIsWon(false);
    startedAtRef.current = null;
    setAnnouncement(game.messages.restarted);
  };

  const handlePresetChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const preset: Preset | undefined = game.presets.find(
      (item) => item.id === event.target.value,
    );
    if (!preset || preset.id === settings.presetId) return;

    startNewGame({
      presetId: preset.id,
      cols: preset.cols,
      rows: preset.rows,
      mobileCols: preset.mobileCols,
      maxWidth: preset.maxWidth,
      typeCount: Math.min(settings.typeCount, maxTypesFor(preset)),
    });
  };

  const handleTypeCountChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const requested = Number(event.target.value);
    if (!Number.isFinite(requested)) return;

    const nextTypeCount = Math.min(
      Math.max(1, Math.round(requested)),
      maxTypes,
    );
    if (nextTypeCount === settings.typeCount) return;

    startNewGame({ ...settings, typeCount: nextTypeCount });
  };

  const boardStyle = {
    "--board-cols": settings.cols,
    "--board-cols-mobile": settings.mobileCols,
    "--board-max": `${settings.maxWidth}px`,
  } as CSSProperties;

  return (
    <section
      className={`${shared.section} ${styles.gameSection}`}
      aria-labelledby="memory-title"
    >
      <header className={styles.gameHeader}>
        <p className={`${shared.eyebrow} ${styles.gameEyebrow}`}>
          <span className={shared.eyebrowLine} aria-hidden="true" />
          {game.eyebrow}
        </p>
        <div className={styles.gameHeadRow}>
          <h1
            className={`${shared.sectionTitle} ${styles.gameTitle}`}
            id="memory-title"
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
                <span className={styles.statEn}>{game.stats.pairs.en} / </span>
                {game.stats.pairs.zh}
              </dt>
              <dd>
                {matchedPairs} / {totalPairs}
              </dd>
            </div>
            <div className={styles.stat}>
              <dt>
                <span className={styles.statEn}>{game.stats.moves.en} / </span>
                {game.stats.moves.zh}
              </dt>
              <dd>
                {moves}
                <small>{game.movesUnit}</small>
              </dd>
            </div>
            <div className={styles.stat}>
              <dt>
                <span className={styles.statEn}>{game.stats.time.en} / </span>
                {game.stats.time.zh}
              </dt>
              <dd>{formatTime(elapsed)}</dd>
            </div>
          </dl>

          <button
            type="button"
            className={styles.restart}
            onClick={() => startNewGame()}
          >
            {game.restart}
          </button>
        </div>

        <div className={styles.settings}>
          <p className={styles.settingsLabel}>{game.settings.label}</p>
          <div className={styles.fields}>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>
                {game.settings.gridLabel}
              </span>
              <span className={styles.selectWrap}>
                <select
                  className={styles.select}
                  value={settings.presetId}
                  onChange={handlePresetChange}
                >
                  {game.presets.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {fillTemplate(game.settings.gridOption, {
                        cols: String(preset.cols),
                        rows: String(preset.rows),
                        cards: String(preset.cols * preset.rows),
                      })}
                    </option>
                  ))}
                </select>
                <span className={styles.selectArrow} aria-hidden="true">
                  ▾
                </span>
              </span>
            </label>

            <label className={styles.field}>
              <span className={styles.fieldLabel}>
                {game.settings.typesLabel}
              </span>
              <span className={styles.selectWrap}>
                <select
                  className={styles.select}
                  value={String(settings.typeCount)}
                  onChange={handleTypeCountChange}
                >
                  {typeOptions.map((count) => (
                    <option key={count} value={count}>
                      {fillTemplate(game.settings.typeOption, {
                        types: String(count),
                      })}
                    </option>
                  ))}
                </select>
                <span className={styles.selectArrow} aria-hidden="true">
                  ▾
                </span>
              </span>
            </label>
          </div>
          <p className={styles.settingsSummary}>{summaryText}</p>
        </div>

        <div className={styles.boardWrap}>
          <div
            className={styles.board}
            role="group"
            aria-label={game.boardLabel}
            style={boardStyle}
          >
            {board.order.map((cardId, index) => {
              const symbol = game.symbols[board.typeByCardId[cardId]];
              const isMatched = matchedIds.includes(cardId);
              const isOpen = openIds.includes(cardId);
              const faceUp = isMatched || isOpen;
              const position = index + 1;
              const cardLabel = isMatched
                ? fillTemplate(game.cardLabels.matched, {
                    position: String(position),
                    label: symbol.label,
                  })
                : faceUp
                  ? fillTemplate(game.cardLabels.open, {
                      position: String(position),
                      label: symbol.label,
                    })
                  : fillTemplate(game.cardLabels.hidden, {
                      position: String(position),
                    });

              return (
                <button
                  key={cardId}
                  type="button"
                  className={`${styles.card} ${
                    toneClasses[symbol.tone] ?? ""
                  } ${faceUp ? styles.cardOpen : ""} ${
                    isMatched ? styles.cardMatched : ""
                  }`}
                  aria-label={cardLabel}
                  aria-disabled={isMatched ? true : undefined}
                  onClick={() => handleCardClick(cardId)}
                >
                  <span className={styles.cardInner}>
                    <span
                      className={`${styles.face} ${styles.faceBack}`}
                      aria-hidden="true"
                    >
                      <span className={styles.backMark}>?</span>
                    </span>
                    <span
                      className={`${styles.face} ${styles.faceFront}`}
                      aria-hidden="true"
                    >
                      {isMatched ? (
                        <span className={styles.matchMark}>✓</span>
                      ) : null}
                      <span className={styles.glyph}>{symbol.glyph}</span>
                      <span className={styles.cardName}>{symbol.label}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.arenaFooter}>
          {isWon ? (
            <div className={styles.result}>
              <h2
                ref={resultTitleRef}
                tabIndex={-1}
                className={styles.resultTitle}
              >
                {game.result.title}
              </h2>
              <p className={styles.resultText}>
                {game.result.beforeMoves} <strong>{moves}</strong>{" "}
                {game.result.afterMoves}{" "}
                <strong>{formatTime(elapsed)}</strong>
                {game.result.afterTime}
              </p>
              <button
                type="button"
                className={styles.again}
                onClick={() => startNewGame()}
              >
                {game.result.again}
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
