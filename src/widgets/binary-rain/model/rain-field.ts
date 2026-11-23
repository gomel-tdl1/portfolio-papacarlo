import type { RainConfig } from '../config/rain-config'

export type Random = () => number

/**
 * One falling stream of glyphs. The whole stream moves together with a fractional
 * position, so it slides down smoothly instead of jumping from row to row.
 */
export interface Drop {
  /** Position of the leading glyph, in rows; fractional, negative while above the screen. */
  head: number
  /** Rows per second. */
  speed: number
  /** Glyphs from the head (index 0) to the end of the tail. Its length is the trail length. */
  glyphs: Uint8Array
  /** Seconds left of the current green flash on the head; 0 when not sparking. */
  spark: number
}

export interface RainField {
  columns: number
  rows: number
  /** One drop per column, `drops[i]` falls in column `i`. */
  drops: Drop[]
}

type FieldConfig = Pick<RainConfig, 'cellSize' | 'speed' | 'trail' | 'respawnGap' | 'spark'>

const between = ([min, max]: readonly [number, number], random: Random) =>
  min + (max - min) * random()

const randomBit = (random: Random) => (random() < 0.5 ? 0 : 1)

function spawnDrop(rows: number, config: FieldConfig, random: Random, initial: boolean): Drop {
  const trail = Math.max(1, Math.round(between(config.trail, random)))
  return {
    // The first frame starts mid-fall so the page is never empty; later drops enter from
    // just above the screen after a short random pause.
    head: initial ? random() * (rows + trail) : -random() * rows * config.respawnGap,
    speed: between(config.speed, random),
    glyphs: Uint8Array.from({ length: trail }, () => randomBit(random)),
    spark: 0,
  }
}

export function createRainField(
  width: number,
  height: number,
  config: FieldConfig,
  random: Random = Math.random,
): RainField {
  const columns = Math.max(0, Math.ceil(width / config.cellSize))
  const rows = Math.max(0, Math.ceil(height / config.cellSize))
  return {
    columns,
    rows,
    drops: Array.from({ length: columns }, () => spawnDrop(rows, config, random, true)),
  }
}

/** Advances the simulation by `dt` seconds. Mutates the field for allocation-free frames. */
export function stepRainField(
  field: RainField,
  dt: number,
  config: FieldConfig & Pick<RainConfig, 'flickerPerSecond'>,
  random: Random = Math.random,
): void {
  for (let column = 0; column < field.drops.length; column++) {
    const drop = field.drops[column]
    if (!drop) continue

    drop.head += drop.speed * dt
    if (drop.head - drop.glyphs.length > field.rows) {
      field.drops[column] = spawnDrop(field.rows, config, random, false)
      continue
    }

    drop.spark =
      drop.spark > 0
        ? Math.max(0, drop.spark - dt)
        : random() < config.spark.perSecond * dt
          ? config.spark.duration
          : 0

    // Expected flips this frame, rounded stochastically so slow rates still flicker.
    const expected = drop.glyphs.length * config.flickerPerSecond * dt
    const flips = Math.floor(expected) + (random() < expected % 1 ? 1 : 0)
    for (let i = 0; i < flips; i++) {
      const index = Math.floor(random() * drop.glyphs.length)
      drop.glyphs[index] = drop.glyphs[index] === 1 ? 0 : 1
    }
  }
}

/** Strength of a drop's green flash, 1 when it starts and fading linearly to 0. */
export function sparkLevel(drop: Pick<Drop, 'spark'>, duration: number): number {
  return duration > 0 ? Math.min(1, Math.max(0, drop.spark / duration)) : 0
}

/** Brightness of the glyph `offset` rows behind the head: 1 at the head, fading towards 0. */
export function trailIntensity(offset: number, trail: number): number {
  if (offset < 0 || offset >= trail) return 0
  return 1 - offset / trail
}
