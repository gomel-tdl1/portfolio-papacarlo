import { useRef } from 'react'

import { useFinePointer, usePrefersReducedMotion } from '@/shared/lib/media'

import { RAIN_CONFIG } from '../config/rain-config'
import { useBinaryRain } from '../model/use-binary-rain'
import styles from './BinaryRain.module.css'

/**
 * Site-wide background of falling 0s and 1s. Grey by default with rare green sparks;
 * on desktop the glyphs around the mouse light up green. Decorative only.
 */
export function BinaryRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const interactive = useFinePointer()
  const reducedMotion = usePrefersReducedMotion()

  useBinaryRain(canvasRef, { config: RAIN_CONFIG, interactive, animated: !reducedMotion })

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
}
