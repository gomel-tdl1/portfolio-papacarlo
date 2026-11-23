import type { RainConfig } from '../config/rain-config'

export type Random = () => number

export interface RainColumns {
  /** Visible height, px. */
  height: number
  /** Current height of each column's print head, in rows. */
  heads: Float64Array
}

/** One glyph printed during a step. Coordinates are the cell centre, px. */
export interface PrintedGlyph {
  x: number
  y: number
  glyph: '0' | '1'
  spark: boolean
}

type StepConfig = Pick<
  RainConfig,
  'cellSize' | 'rowsPerTick' | 'printChance' | 'restartChance' | 'sparkChance'
>

/** Probability that an event with per-tick chance `p` happens at least once in `ticks`. */
export const chanceOver = (p: number, ticks: number) => 1 - (1 - p) ** ticks

export function createRainColumns(
  width: number,
  height: number,
  config: Pick<RainConfig, 'cellSize'>,
  random: Random = Math.random,
): RainColumns {
  const columns = Math.max(0, Math.ceil(width / config.cellSize))
  const rows = Math.max(0, Math.ceil(height / config.cellSize))
  // Spread the heads over the screen and a little above it, so columns are out of phase.
  return {
    height,
    heads: Float64Array.from({ length: columns }, () => random() * (rows + 20) - 20),
  }
}

/**
 * Advances every column by `ticks` (fractional) and calls `print` for each glyph laid down.
 * Mutates `state`; allocation-free apart from the printed glyph objects.
 */
export function stepRainColumns(
  state: RainColumns,
  ticks: number,
  config: StepConfig,
  print: (glyph: PrintedGlyph) => void,
  random: Random = Math.random,
): void {
  const { cellSize } = config
  const printChance = chanceOver(config.printChance, ticks)
  const restartChance = chanceOver(config.restartChance, ticks)

  for (let column = 0; column < state.heads.length; column++) {
    const head = state.heads[column] ?? 0

    if (head >= 0 && random() < printChance) {
      print({
        x: column * cellSize + cellSize / 2,
        y: head * cellSize,
        glyph: random() < 0.5 ? '0' : '1',
        spark: random() < config.sparkChance,
      })
    }

    const next = head + config.rowsPerTick * ticks
    state.heads[column] = next * cellSize > state.height && random() < restartChance ? 0 : next
  }
}
