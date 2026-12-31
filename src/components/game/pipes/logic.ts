export type DifficultyId = "easy" | "normal" | "hard";
export type Direction = "up" | "right" | "down" | "left";
export type PipeShape = "straight" | "elbow" | "tee" | "cross";
export type CellKind = "pipe" | "source" | "sink";

export type PipeCell = {
  id: number;
  row: number;
  col: number;
  kind: CellKind;
  shape?: PipeShape;
  rotation: number;
  port?: Direction;
};

export type Puzzle = {
  difficulty: DifficultyId;
  cols: number;
  rows: number;
  cells: PipeCell[];
  sourceId: number;
  sinkId: number;
};

export type FlowResult = {
  flowedIds: Set<number>;
  reachedSink: boolean;
  count: number;
};

export type DifficultyRule = {
  cols: number;
  rows: number;
  minPath: number;
  maxPath: number;
  minTees: number;
  minCrosses: number;
  boardMax: number;
};

export const DIFFICULTY_RULES: Record<DifficultyId, DifficultyRule> = {
  easy: {
    cols: 4,
    rows: 4,
    minPath: 4,
    maxPath: 6,
    minTees: 1,
    minCrosses: 1,
    boardMax: 480,
  },
  normal: {
    cols: 5,
    rows: 5,
    minPath: 7,
    maxPath: 11,
    minTees: 2,
    minCrosses: 1,
    boardMax: 560,
  },
  hard: {
    cols: 6,
    rows: 6,
    minPath: 12,
    maxPath: 18,
    minTees: 2,
    minCrosses: 2,
    boardMax: 640,
  },
};

export const DEFAULT_DIFFICULTY: DifficultyId = "normal";
export const INITIAL_SEED = 0x41;

export const DIRECTIONS: readonly Direction[] = [
  "up",
  "right",
  "down",
  "left",
];

const DELTAS: Record<Direction, readonly [number, number]> = {
  up: [-1, 0],
  right: [0, 1],
  down: [1, 0],
  left: [0, -1],
};

const OPPOSITE: Record<Direction, Direction> = {
  up: "down",
  right: "left",
  down: "up",
  left: "right",
};

const BASE_PORTS: Record<PipeShape, readonly Direction[]> = {
  straight: ["left", "right"],
  elbow: ["up", "right"],
  tee: ["up", "left", "right"],
  cross: ["up", "right", "down", "left"],
};

const FILLER_WEIGHTS: Record<PipeShape, number> = {
  straight: 0.34,
  elbow: 0.34,
  tee: 0.2,
  cross: 0.12,
};

type Position = { row: number; col: number };

export function isDifficultyId(value: string): value is DifficultyId {
  return value === "easy" || value === "normal" || value === "hard";
}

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

function cellKey(row: number, col: number) {
  return `${row},${col}`;
}

function positionKey(position: Position) {
  return cellKey(position.row, position.col);
}

function opposite(direction: Direction): Direction {
  return OPPOSITE[direction];
}

function rotateDirection(direction: Direction, rotation: number): Direction {
  const quarterTurns = ((rotation % 4) + 4) % 4;
  return DIRECTIONS[
    (DIRECTIONS.indexOf(direction) + quarterTurns) % 4
  ];
}

function directionBetween(from: Position, to: Position): Direction {
  for (const direction of DIRECTIONS) {
    const [dr, dc] = DELTAS[direction];
    if (from.row + dr === to.row && from.col + dc === to.col) {
      return direction;
    }
  }

  throw new Error("Positions are not adjacent");
}

function isBoundary(position: Position, cols: number, rows: number) {
  return (
    position.row === 0 ||
    position.row === rows - 1 ||
    position.col === 0 ||
    position.col === cols - 1
  );
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function getPorts(cell: PipeCell): Direction[] {
  if (cell.kind !== "pipe") {
    return cell.port ? [cell.port] : [];
  }

  if (!cell.shape) return [];

  return BASE_PORTS[cell.shape].map((direction) =>
    rotateDirection(direction, cell.rotation),
  );
}

/** Unrotated port layout, used when the SVG itself is rotated by CSS. */
export function getBasePorts(shape: PipeShape): Direction[] {
  return [...BASE_PORTS[shape]];
}

/**
 * Finds a self-avoiding path from a boundary cell to another boundary cell.
 * The endpoints become the source and the sink; interior cells become
 * straight or elbow pipes that follow the path.
 */
function generatePath(
  cols: number,
  rows: number,
  minLength: number,
  maxLength: number,
  random: () => number,
): Position[] | null {
  const boundary: Position[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (row === 0 || row === rows - 1 || col === 0 || col === cols - 1) {
        boundary.push({ row, col });
      }
    }
  }

  for (let attempt = 0; attempt < 80; attempt += 1) {
    const start = boundary[Math.floor(random() * boundary.length)];
    const visited = new Set<string>([positionKey(start)]);
    const path: Position[] = [start];
    let visitedStates = 0;
    const stateBudget = 60000;

    const search = (): boolean => {
      visitedStates += 1;
      if (visitedStates > stateBudget) return false;

      const current = path[path.length - 1];
      const length = path.length;

      if (length >= minLength && isBoundary(current, cols, rows)) {
        if (length === maxLength || random() < 0.36) return true;
      }

      if (length >= maxLength) return false;

      const nextSteps: Position[] = [];
      for (const direction of DIRECTIONS) {
        const [dr, dc] = DELTAS[direction];
        const next = { row: current.row + dr, col: current.col + dc };
        if (
          next.row >= 0 &&
          next.row < rows &&
          next.col >= 0 &&
          next.col < cols &&
          !visited.has(positionKey(next))
        ) {
          nextSteps.push(next);
        }
      }

      for (const next of shuffle(nextSteps, random)) {
        visited.add(positionKey(next));
        path.push(next);
        if (search()) return true;
        path.pop();
        visited.delete(positionKey(next));
      }

      return false;
    };

    if (search()) return path;
  }

  return null;
}

function pickFillerShape(random: () => number): PipeShape {
  const roll = random();
  if (roll < FILLER_WEIGHTS.straight) return "straight";
  if (roll < FILLER_WEIGHTS.straight + FILLER_WEIGHTS.elbow) return "elbow";
  if (
    roll <
    FILLER_WEIGHTS.straight + FILLER_WEIGHTS.elbow + FILLER_WEIGHTS.tee
  ) {
    return "tee";
  }
  return "cross";
}

export function createPuzzle(
  difficulty: DifficultyId = DEFAULT_DIFFICULTY,
  random: () => number = Math.random,
): Puzzle {
  const rule = DIFFICULTY_RULES[difficulty];

  for (let attempt = 0; attempt < 80; attempt += 1) {
    const path = generatePath(
      rule.cols,
      rule.rows,
      rule.minPath,
      rule.maxPath,
      random,
    );
    if (!path) continue;

    const totalCells = rule.cols * rule.rows;
    const pathIndex = new Map<number, number>();
    path.forEach((position, index) => {
      pathIndex.set(position.row * rule.cols + position.col, index);
    });

    const shapes: Array<PipeShape | undefined> = Array.from(
      { length: totalCells },
      () => undefined,
    );
    let pathHasStraight = false;
    let pathHasElbow = false;

    for (let index = 1; index < path.length - 1; index += 1) {
      const current = path[index];
      const incoming = directionBetween(current, path[index - 1]);
      const outgoing = directionBetween(current, path[index + 1]);
      const isStraight = opposite(incoming) === outgoing;
      shapes[current.row * rule.cols + current.col] = isStraight
        ? "straight"
        : "elbow";
      if (isStraight) pathHasStraight = true;
      else pathHasElbow = true;
    }

    const fillerIndexes: number[] = [];
    for (let index = 0; index < totalCells; index += 1) {
      if (!pathIndex.has(index)) fillerIndexes.push(index);
    }

    const requiredShapes: PipeShape[] = [];
    if (!pathHasStraight) requiredShapes.push("straight");
    if (!pathHasElbow) requiredShapes.push("elbow");
    for (let count = 0; count < rule.minTees; count += 1) {
      requiredShapes.push("tee");
    }
    for (let count = 0; count < rule.minCrosses; count += 1) {
      requiredShapes.push("cross");
    }
    if (requiredShapes.length > fillerIndexes.length) continue;

    const shuffledFillers = shuffle(fillerIndexes, random);
    requiredShapes.forEach((shape, index) => {
      shapes[shuffledFillers[index]] = shape;
    });
    for (let index = requiredShapes.length; index < shuffledFillers.length; index += 1) {
      shapes[shuffledFillers[index]] = pickFillerShape(random);
    }

    const sourcePosition = path[0];
    const sinkPosition = path[path.length - 1];
    const sourceId = sourcePosition.row * rule.cols + sourcePosition.col;
    const sinkId = sinkPosition.row * rule.cols + sinkPosition.col;

    const cells: PipeCell[] = [];
    for (let index = 0; index < totalCells; index += 1) {
      const row = Math.floor(index / rule.cols);
      const col = index % rule.cols;
      const rotation = Math.floor(random() * 4);

      if (index === sourceId) {
        cells.push({
          id: index,
          row,
          col,
          kind: "source",
          rotation: 0,
          port: directionBetween(sourcePosition, path[1]),
        });
      } else if (index === sinkId) {
        cells.push({
          id: index,
          row,
          col,
          kind: "sink",
          rotation: 0,
          port: directionBetween(sinkPosition, path[path.length - 2]),
        });
      } else {
        cells.push({
          id: index,
          row,
          col,
          kind: "pipe",
          shape: shapes[index],
          rotation,
        });
      }
    }

    const puzzle: Puzzle = {
      difficulty,
      cols: rule.cols,
      rows: rule.rows,
      cells,
      sourceId,
      sinkId,
    };

    if (!computeFlow(puzzle).reachedSink) return puzzle;
  }

  throw new Error("Could not generate a pipe puzzle");
}

export function computeFlow(puzzle: Puzzle): FlowResult {
  const source = puzzle.cells.find((cell) => cell.kind === "source");
  const sink = puzzle.cells.find((cell) => cell.kind === "sink");
  const flowedIds = new Set<number>();
  if (!source) {
    return { flowedIds, reachedSink: false, count: 0 };
  }

  const byPosition = new Map<string, PipeCell>();
  for (const cell of puzzle.cells) {
    byPosition.set(cellKey(cell.row, cell.col), cell);
  }

  const queue: PipeCell[] = [source];
  flowedIds.add(source.id);

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;

    for (const direction of getPorts(current)) {
      const [dr, dc] = DELTAS[direction];
      const neighbor = byPosition.get(
        cellKey(current.row + dr, current.col + dc),
      );
      if (!neighbor || flowedIds.has(neighbor.id)) continue;
      if (!getPorts(neighbor).includes(opposite(direction))) continue;

      flowedIds.add(neighbor.id);
      queue.push(neighbor);
    }
  }

  return {
    flowedIds,
    reachedSink: sink ? flowedIds.has(sink.id) : false,
    count: flowedIds.size,
  };
}

/**
 * Rotates a pipe cell clockwise by 90°. Source and sink fixtures stay fixed.
 * Returns the same puzzle when the cell cannot rotate.
 */
export function rotatePipe(puzzle: Puzzle, cellId: number): Puzzle {
  const target = puzzle.cells.find((cell) => cell.id === cellId);
  if (!target || target.kind !== "pipe") return puzzle;

  return {
    ...puzzle,
    cells: puzzle.cells.map((cell) =>
      cell.id === cellId ? { ...cell, rotation: cell.rotation + 1 } : cell,
    ),
  };
}
