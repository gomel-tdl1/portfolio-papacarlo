import { useEffect, useRef } from 'react'

import styles from './Lightbox.module.css'

export interface LightboxImage {
  src: string
  alt: string
  width: number
  height: number
}

interface LightboxProps {
  images: readonly LightboxImage[]
  /** Open image, or null when closed. */
  index: number | null
  title: string
  onIndexChange: (index: number) => void
  onClose: () => void
}

/**
 * Full-size image viewer on the native modal <dialog>: the browser handles focus trapping,
 * Esc and the top layer. Arrow keys move between images; a click outside closes it.
 */
export function Lightbox({ images, index, title, onIndexChange, onClose }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const open = index !== null
  const image = index === null ? undefined : images[index]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const step = (delta: number) => {
    if (index === null) return
    const next = index + delta
    if (next >= 0 && next < images.length) onIndexChange(next)
  }

  return (
    // The dialog closes on Esc by itself; keydown only adds arrow navigation.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={title}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        if (event.key === 'ArrowLeft') step(-1)
      }}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {image ? (
        <>
          <div className={styles.bar}>
            <span>
              {title} · {(index ?? 0) + 1} / {images.length}
            </span>
            <div className={styles.controls}>
              <button
                type="button"
                className={styles.control}
                onClick={() => {
                  step(-1)
                }}
                disabled={index === 0}
                aria-label="Previous screenshot"
              >
                ←
              </button>
              <button
                type="button"
                className={styles.control}
                onClick={() => {
                  step(1)
                }}
                disabled={index === images.length - 1}
                aria-label="Next screenshot"
              >
                →
              </button>
              <button type="button" className={styles.control} onClick={onClose} aria-label="Close">
                ×
              </button>
            </div>
          </div>
          <img
            className={styles.image}
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
          />
          <p className={styles.caption}>{image.alt}</p>
        </>
      ) : null}
    </dialog>
  )
}
