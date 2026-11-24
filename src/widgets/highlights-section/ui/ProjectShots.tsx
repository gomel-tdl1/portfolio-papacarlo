import { useEffect, useRef } from 'react'

import type { Screenshot } from '@/entities/project'
import { prefersReducedMotion } from '@/shared/lib/media'
import { ASSEMBLE_TRANSITION_CONFIG, assembleElement, SOLID_ATTR } from '@/shared/lib/motion'

import styles from './ProjectShots.module.css'

/** Short assemble, so a screenshot rebuilds itself from 0/1 in about a second. */
const SHOT_ASSEMBLE = {
  ...ASSEMBLE_TRANSITION_CONFIG,
  columnDelayMs: 200,
  noiseChance: 0,
  holdMs: 350,
  sweepMs: 450,
}

const hostOf = (url: string) => new URL(url).host.replace(/^www\./, '')

interface ProjectShotsProps {
  name: string
  url: string | undefined
  shots: readonly Screenshot[]
  current: number
  /** Only the project on stage animates its screenshot. */
  active: boolean
  onSelect: (index: number) => void
  onOpen: (index: number) => void
}

/** The project's screenshots in a hairline browser window; click to view full size. */
export function ProjectShots({
  name,
  url,
  shots,
  current,
  active,
  onSelect,
  onOpen,
}: ProjectShotsProps) {
  const windowRef = useRef<HTMLDivElement>(null)
  const shot = shots[current] ?? shots[0]

  // Each new screenshot builds itself out of falling 0/1.
  useEffect(() => {
    const element = windowRef.current
    if (!element || !shot || !active || prefersReducedMotion()) return
    const playback = assembleElement(element, SHOT_ASSEMBLE)
    return () => {
      playback.stop()
    }
  }, [shot, active])

  if (!shot) return null

  return (
    <figure className={styles.shots}>
      <div ref={windowRef} className={styles.window}>
        <div className={styles.address}>
          <span>{url ? hostOf(url) : name}</span>
          {url ? (
            <a href={url} target="_blank" rel="noreferrer" aria-label={`Open ${name} website`}>
              live ↗
            </a>
          ) : null}
        </div>
        <button
          type="button"
          className={styles.zoom}
          onClick={() => {
            onOpen(current)
          }}
          aria-label={`View screenshot full size: ${shot.alt}`}
          {...{ [SOLID_ATTR]: '' }}
        >
          <img
            className={styles.image}
            src={shot.src}
            alt=""
            width={shot.width}
            height={shot.height}
            loading="lazy"
            decoding="async"
          />
        </button>
      </div>
      {shots.length > 1 ? (
        <div className={styles.dots} role="group" aria-label={`${name} screenshots`}>
          {shots.map((item, i) => (
            <button
              key={item.src}
              type="button"
              className={styles.dot}
              aria-pressed={i === current}
              aria-label={`Screenshot ${String(i + 1)}: ${item.alt}`}
              onClick={() => {
                onSelect(i)
              }}
            />
          ))}
        </div>
      ) : null}
    </figure>
  )
}
