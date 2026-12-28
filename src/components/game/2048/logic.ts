export const BOARD_SIZE = 4;
export const WIN_VALUE = 2048;
export const INITIAL_SEED = 0x2048;

export type Direction = "up" | "down" | "left" | "right";
export type TileAnimation = "new" | "merged";
export type Tile = {
  id: number;
  value: number;
  row: number;
  col: number;
  animation?: TileAnimation;
};
export type GameState = {
  tiles: Tile[];
  score: number;
  moves: number;
  nextId: number;
  hasWon: boolean;
  keepPlaying: boolean;
};
export type MoveResult = {
  state: GameState;
  moved: boolean;
  scoreGained: number;
  mergedValues: number[];
  reachedWin: boolean;
};

type Position = { row: number; col: number };

export function createSeededRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function getEmptyPositions(tiles: Tile[]): Position[] {
  const occupied = new Set(
    tiles.map((tile) => tile.row * BOARD_SIZE + tile.col),
  );
  const positions: Position[] = [];

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      if (!occupied.has(row * BOARD_SIZE + col)) {
        positions.push({ row, col });
      }
    }
  }

  return positions;
}

/**
 * Adds one random tile (90% a 2, 10% a 4) to an empty cell.
 * `random` is injectable so the initial board can be deterministic for SSR
 * and so the movement logic can be unit-tested.
 */
function spawnRandomTile(
  tiles: Tile[],
  nextId: number,
  random: () => number,
): { tiles: Tile[]; nextId: number } {
  const empty = getEmptyPositions(tiles);
  if (empty.length === 0) return { tiles, nextId };

  const position =
    empty[Math.min(empty.length - 1, Math.floor(random() * empty.length))];
  const value = random() < 0.9 ? 2 : 4;

  return {
    tiles: [
      ...tiles,
      {
        id: nextId,
        value,
        row: position.row,
        col: position.col,
        animation: "new",
      },
    ],
    nextId: nextId + 1,
  };
}

export function createInitialState(
  random: () => number = Math.random,
): GameState {
  let tiles: Tile[] = [];
  let nextId = 1;

  for (let count = 0; count < 2; count += 1) {
    const spawned = spawnRandomTile(tiles, nextId, random);
    tiles = spawned.tiles;
    nextId = spawned.nextId;
  }

  return {
    tiles,
    score: 0,
    moves: 0,
    nextId,
    hasWon: false,
    keepPlaying: false,
  };
}

function createGrid(tiles: Tile[]): Array<Array<Tile | null>> {
  const grid: Array<Array<Tile | null>> = Array.from(
    { length: BOARD_SIZE },
    () => Array<Tile | null>(BOARD_SIZE).fill(null),
  );

  for (const tile of tiles) {
    grid[tile.row][tile.col] = tile;
  }

  return grid;
}

/** Each line is ordered from the edge tiles slide towards. */
function getLines(direction: Direction): Position[][] {
  const lines: Position[][] = [];
  const indices = Array.from({ length: BOARD_SIZE }, (_, index) => index);

  if (direction === "left" || direction === "right") {
    const cols = direction === "left" ? indices : [...indices].reverse();
    for (const row of indices) {
      lines.push(cols.map((col) => ({ row, col })));
    }
  } else {
    const rows = direction === "up" ? indices : [...indices].reverse();
    for (const col of indices) {
      lines.push(rows.map((row) => ({ row, col })));
    }
  }

  return lines;
}

export function move(
  state: GameState,
  direction: Direction,
  random: () => number = Math.random,
): MoveResult {
  const grid = createGrid(state.tiles);
  let nextId = state.nextId;
  let scoreGained = 0;
  let moved = false;
  const mergedValues: number[] = [];
  const nextTiles: Tile[] = [];

  for (const line of getLines(direction)) {
    const entries = line
      .map(({ row, col }) => grid[row][col])
      .filter((tile): tile is Tile => tile !== null);

    let outputIndex = 0;
    let index = 0;

    while (index < entries.length) {
      const current = entries[index];
      const following = entries[index + 1];
      const target = line[outputIndex];

      if (following && following.value === current.value) {
        const value = current.value * 2;
        nextTiles.push({
          id: nextId,
          value,
          row: target.row,
          col: target.col,
          animation: "merged",
        });
        nextId += 1;
        scoreGained += value;
        mergedValues.push(value);
        moved = true;
        index += 2;
      } else {
        if (current.row !== target.row || current.col !== target.col) {
          moved = true;
        }
        nextTiles.push({
          id: current.id,
          value: current.value,
          row: target.row,
          col: target.col,
        });
        index += 1;
      }

      outputIndex += 1;
    }
  }

  if (!moved) {
    return {
      state,
      moved: false,
      scoreGained: 0,
      mergedValues: [],
      reachedWin: false,
    };
  }

  const spawned = spawnRandomTile(nextTiles, nextId, random);
  const hasWon =
    state.hasWon ||
    spawned.tiles.some((tile) => tile.value >= WIN_VALUE);
  const reachedWin = !state.hasWon && hasWon;

  return {
    state: {
      tiles: spawned.tiles,
      score: state.score + scoreGained,
      moves: state.moves + 1,
      nextId: spawned.nextId,
      hasWon,
      keepPlaying: state.keepPlaying,
    },
    moved: true,
    scoreGained,
    mergedValues,
    reachedWin,
  };
}

export function getMaxTile(tiles: Tile[]) {
  return tiles.reduce((max, tile) => Math.max(max, tile.value), 0);
}

export function isGameOver(tiles: Tile[]) {
  if (tiles.length < BOARD_SIZE * BOARD_SIZE) return false;

  const grid = createGrid(tiles);

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const value = grid[row][col]?.value;
      if (col + 1 < BOARD_SIZE && grid[row][col + 1]?.value === value) {
        return false;
      }
      if (row + 1 < BOARD_SIZE && grid[row + 1][col]?.value === value) {
        return false;
      }
    }
  }

  return true;
}
