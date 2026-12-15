'use client'

import classNames from 'classnames'
import type { ComponentProps, CSSProperties } from 'react'

import { useKeyboardInset } from '../hooks/useKeyboardInset'
import styles from './ActionBar.module.scss'

export type ActionBarProps = ComponentProps<'div'> & {
  /** Two ways to go on: side by side on desktop (stacked on mobile). */
  row?: boolean
  /** On mobile the bar takes no side padding of its own: its buttons line up
   * with a page that has its own side margins. */
  flush?: boolean
  /** For a screen with fields and buttons with a word or two (Back / Book,
   * Save / Cancel): on mobile they share one row, so the on-screen keyboard
   * leaves room for the content. Longer labels wrap into a column by
   * themselves; without `compact` buttons are always stacked on mobile. */
  compact?: boolean
}

// The main action(s) of a form or a step. On mobile it is pinned to the bottom
// of the screen, above the home indicator, and rises above the on-screen
// keyboard (useKeyboardInset), so the action stays reachable while typing.
// On desktop it sits in the flow. Put it inside the <form>, after the fields.
export const ActionBar = ({
  className,
  style,
  children,
  row,
  flush,
  compact,
  ...props
}: ActionBarProps) => {
  const keyboardInset = useKeyboardInset()

  return (
    <div
      {...props}
      className={classNames(styles.bar, className)}
      // Geometry only: how far the keyboard reaches up.
      style={
        { ...style, '--keyboard-inset': `${keyboardInset}px` } as CSSProperties
      }
      data-keyboard-open={keyboardInset > 0 || undefined}
      data-row={row || undefined}
      data-flush={flush || undefined}
      data-compact={compact || undefined}
    >
      {children}
    </div>
  )
}
