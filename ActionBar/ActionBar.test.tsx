// @vitest-environment happy-dom
import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { ActionBar } from './ActionBar'

afterEach(() => vi.unstubAllGlobals())

test('rises by the height the keyboard covers, and settles back', () => {
  vi.stubGlobal('innerHeight', 844)
  const viewport = Object.assign(new EventTarget(), {
    height: 844,
    offsetTop: 0,
    scale: 1,
  })
  vi.stubGlobal('visualViewport', viewport)

  render(
    <ActionBar data-testid="bar">
      <button type="submit">Continue</button>
    </ActionBar>,
  )
  const bar = screen.getByTestId('bar')
  expect(bar.style.getPropertyValue('--keyboard-inset')).toBe('0px')
  expect(bar.hasAttribute('data-keyboard-open')).toBe(false)

  viewport.height = 508
  act(() => {
    viewport.dispatchEvent(new Event('resize'))
  })
  expect(bar.style.getPropertyValue('--keyboard-inset')).toBe('336px')
  expect(bar.hasAttribute('data-keyboard-open')).toBe(true)

  viewport.height = 844
  act(() => {
    viewport.dispatchEvent(new Event('resize'))
  })
  expect(bar.style.getPropertyValue('--keyboard-inset')).toBe('0px')
  expect(screen.getByRole('button', { name: 'Continue' })).toBeTruthy()
})

test('row and flush are marks on the bar, off by default', () => {
  const { rerender } = render(<ActionBar data-testid="bar">x</ActionBar>)
  const bar = screen.getByTestId('bar')
  expect(bar.hasAttribute('data-row')).toBe(false)
  expect(bar.hasAttribute('data-flush')).toBe(false)

  rerender(
    <ActionBar data-testid="bar" row flush>
      x
    </ActionBar>,
  )
  expect(bar.hasAttribute('data-row')).toBe(true)
  expect(bar.hasAttribute('data-flush')).toBe(true)
})

test('a flush bar still covers the page edge to edge on mobile', async () => {
  const { join } = await import('node:path')
  const { compile } = await import('sass')
  const css = compile(join(__dirname, 'ActionBar.module.scss')).css
  const flush = css.match(
    /@media[^{]*max-width[^{]*\{[\s\S]*?\.bar\[data-flush\]\s*\{([^}]*)\}/,
  )?.[1]

  // No side padding, so what the bar covers is painted sideways: a focused
  // field scrolling under it must not show its outline beside the buttons.
  expect(flush).toMatch(/box-shadow:[^;]*-100vw[^;]*100vw/)
  expect(flush).toContain('var(--color-bw-white)')
})

test('compact: short buttons share a row on mobile and wrap into a column when they do not fit', async () => {
  const { join } = await import('node:path')
  const { compile } = await import('sass')
  render(
    <ActionBar compact data-testid="bar">
      <button>Back</button>
    </ActionBar>,
  )
  expect(screen.getByTestId('bar').hasAttribute('data-compact')).toBe(true)

  const css = compile(join(__dirname, 'ActionBar.module.scss')).css
  const rule = css.match(
    /@media[^{]*max-width[^{]*\{[\s\S]*?\.bar\[data-compact\]\s*\{([^}]*)\}/,
  )?.[1]
  expect(rule).toContain('flex-direction: row')
  expect(rule).toContain('flex-wrap: wrap')
  // Halves, not content widths; a label wider than its half wraps the bar.
  const child = css.match(
    /@media[^{]*max-width[^{]*\{[\s\S]*?\.bar\[data-compact\] > \* \{([^}]*)\}/,
  )?.[1]
  expect(child).toMatch(/flex:\s*1 1 calc\(50% - /)
  expect(child).toContain('min-width: max-content')
  // Without `compact` the default stays a column.
  expect(css).not.toMatch(/\.bar\s*\{[^}]*flex-wrap/)
})
