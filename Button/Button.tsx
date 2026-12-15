'use client'

import { Button as BaseButton } from '@base-ui/react/button'
import { ComponentProps, ReactNode } from 'react'
import cn from 'classnames'
import { Spinner } from '../Spinner/Spinner'
import styles from './Button.module.scss'

export type ButtonSize = 'small' | 'medium' | 'large'
// 'nav': a link in a navigation (a row, or a full-width row of a sheet); it has its own
// colors; a `colorScheme` (not `outline`) recolors its text, e.g. `red` for a row that deletes.
// The current page's link carries aria-current="page".
export type ButtonVariant = 'solid' | 'ghost' | 'nav'
export type ButtonColorScheme =
  | 'black'
  | 'grey'
  | 'white'
  | 'lightBlue'
  | 'blue'
  | 'red'
  | 'lightRed'
  | 'outline'

type ButtonAlign = 'left' | 'center' | 'right'

// A link can't be disabled, so `href` and `disabled` exclude each other.
type ButtonTarget =
  | { href: string; target?: string; rel?: string; disabled?: never }
  | { href?: undefined; target?: never; rel?: never }

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'disabled'> &
  ButtonTarget & {
    disabled?: boolean
    children: ReactNode
    size?: ButtonSize
    fullWidth?: boolean
    align?: ButtonAlign
    loading?: boolean
    variant?: ButtonVariant
    colorScheme?: ButtonColorScheme
  }

const blurTarget = (e: { currentTarget: EventTarget | null }) => {
  ;(e.currentTarget as HTMLButtonElement | null)?.blur()
}

export const Button = ({
  children,
  size = 'medium',
  variant = 'solid',
  colorScheme,
  className,
  fullWidth,
  align,
  loading,
  disabled,
  href,
  target,
  rel,
  render,
  nativeButton,
  onClick,
  onPointerUp,
  onTouchEnd,
  ...props
}: ButtonProps) => {
  // a render template: base-ui puts the children into it
  const linkTemplate = href ? (
    // eslint-disable-next-line jsx-a11y/anchor-has-content
    <a href={href} target={target} rel={rel} />
  ) : undefined

  // A nav row keeps its own grey until a scheme is asked for; `outline` is a box, not a row.
  const scheme =
    variant === 'nav'
      ? colorScheme !== 'outline'
        ? colorScheme
        : undefined
      : (colorScheme ?? 'black')

  return (
    <BaseButton
      disabled={disabled}
      render={render ?? linkTemplate}
      nativeButton={nativeButton ?? (href ? false : undefined)}
      // base-ui gives a non-native element role="button"; an <a href> is a link
      role={href ? 'link' : undefined}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      className={cn(
        styles.button,
        styles[size],
        styles[variant],
        scheme && styles[scheme],
        className,
        { [styles.fullWidth]: fullWidth, [styles.loading]: loading },
        align && styles[`align_${align}`],
      )}
      onClick={(e) => {
        if (loading) {
          e.preventDefault()
          return
        }
        onClick?.(e)
      }}
      onPointerUp={(e) => {
        blurTarget(e)
        onPointerUp?.(e)
      }}
      onTouchEnd={(e) => {
        blurTarget(e)
        onTouchEnd?.(e)
      }}
      {...props}
    >
      {loading ? (
        <>
          <span className={styles.contentHidden}>{children}</span>
          <span className={styles.spinner}>
            <Spinner size={size} />
          </span>
        </>
      ) : (
        children
      )}
    </BaseButton>
  )
}
