import type { RainConfig } from '../config/rain-config'

export type Random = () => number

/**
 * The rain as a grid of cells. Each column has a moving head; cells remember which glyph
 * was printed into them and when, and fade with age. Row-major typed arrays keep it cheap.
 */
export interface RainGrid {
  columns: number
  rows: number
  /** Head position per column, in rows (fractional). */
  heads: Float64Array
  /** Glyph the head is currently carrying, per column. */
  headGlyph: Uint8Array
  /** When each cell was last printed, in ms; -Infinity if never. */
  born: Float64Array
  glyph: Uint8Array
  spark: Uint8Array
}

type GridConfig = Pick<
  RainConfig,
  'tickMs' | 'cellSize' | 'rowsPerTick' | 'printChance' | 'restartChance' | 'sparkChance'
>

/** Probability that an event with per-tick chance `p` happens at least once in `ticks`. */
export const chanceOver = (p: number, ticks: number) => 1 - (1 - p) ** ticks

const randomBit = (random: Random) => (random() < 0.5 ? 0 : 1)

export function createRainGrid(
  width: number,
  height: number,
  config: Pick<RainConfig, 'cellSize'>,
  random: Random = Math.random,
): RainGrid {
  const columns = Math.max(0, Math.ceil(width / config.cellSize))
  const rows = Math.max(0, Math.ceil(height / config.cellSize))
  return {
    columns,
    rows,
    // Out of phase from the start: some heads on screen, some still above it.
    heads: Float64Array.from({ length: columns }, () => random() * (rows + 20) - 20),
    headGlyph: Uint8Array.from({ length: columns }, () => randomBit(random)),
    born: new Float64Array(columns * rows).fill(Number.NEGATIVE_INFINITY),
    glyph: new Uint8Array(columns * rows),
    spark: new Uint8Array(columns * rows),
  }
}

/**
 * Moves every head down by `dtMs` worth of ticks. Each cell a head leaves behind may get
 * the glyph it carried, replacing whatever was there. Mutates `grid`.
 */
export function stepRainGrid(
  grid: RainGrid,
  now: number,
  dtMs: number,
  config: GridConfig,
  random: Random = Math.random,
): void {
  const ticks = dtMs / config.tickMs
  const restartChance = chanceOver(config.restartChance, ticks)

  for (let column = 0; column < grid.columns; column++) {
    const from = grid.heads[column] ?? 0
    const to = from + config.rowsPerTick * ticks

    // Rows the head has fully passed during this step.
    for (
      let row = Math.max(0, Math.floor(from));
      row < Math.min(grid.rows, Math.floor(to));
      row++
    ) {
      if (random() < config.printChance) {
        const cell = row * grid.columns + column
        grid.born[cell] = now
        grid.glyph[cell] = grid.headGlyph[column] ?? 0
        grid.spark[cell] = random() < config.sparkChance ? 1 : 0
      }
      grid.headGlyph[column] = randomBit(random)
    }

    grid.heads[column] = to > grid.rows && random() < restartChance ? 0 : to
  }
}

/** Brightness left after `ageMs`: 1 when printed, fading by `fadePerTick` every tick. */
export function fadeAfter(ageMs: number, config: Pick<RainConfig, 'tickMs' | 'fadePerTick'>) {
  if (ageMs < 0) return 0
  return (1 - config.fadePerTick) ** (ageMs / config.tickMs)
}
