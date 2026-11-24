import { fireEvent, render, screen } from '@testing-library/react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { Lightbox } from './Lightbox'

const images = [
  { src: '/a.webp', alt: 'First screen', width: 16, height: 9 },
  { src: '/b.webp', alt: 'Second screen', width: 16, height: 9 },
]

beforeAll(() => {
  // jsdom has no <dialog> modal support.
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.open = true
  })
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false
  })
})

describe('Lightbox', () => {
  it('opens as a modal on the chosen image', () => {
    render(
      <Lightbox images={images} index={1} title="Demo" onIndexChange={vi.fn()} onClose={vi.fn()} />,
    )
    expect(screen.getByRole('img', { name: 'Second screen' })).toBeInTheDocument()
    expect(screen.getByText('Demo · 2 / 2')).toBeInTheDocument()
  })

  it('moves between images with the arrow keys and buttons, without going past the ends', () => {
    const onIndexChange = vi.fn()
    render(
      <Lightbox
        images={images}
        index={0}
        title="Demo"
        onIndexChange={onIndexChange}
        onClose={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Previous screenshot' })).toBeDisabled()
    fireEvent.keyDown(screen.getByRole('img').closest('dialog')!, { key: 'ArrowRight' })
    expect(onIndexChange).toHaveBeenCalledWith(1)
    fireEvent.keyDown(screen.getByRole('img').closest('dialog')!, { key: 'ArrowLeft' })
    expect(onIndexChange).toHaveBeenCalledTimes(1)
  })

  it('closes from the close button', () => {
    const onClose = vi.fn()
    render(
      <Lightbox images={images} index={0} title="Demo" onIndexChange={vi.fn()} onClose={onClose} />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalled()
  })
})
