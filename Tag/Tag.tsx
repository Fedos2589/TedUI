'use client'

import { ComponentProps, ReactNode } from 'react'
import cn from 'classnames'
import { useTranslation } from 'react-i18next'
import { RiCloseLine } from '@remixicon/react'
import { IconButton } from '../IconButton/IconButton'
import styles from './Tag.module.scss'

export type TagVariant = 'filled' | 'outlined' | 'tinted'
export type TagSize = 'small' | 'medium' | 'big'
export type TagColorScheme = 'blue' | 'grey' | 'emerald' | 'orange' | 'red'

export interface TagProps extends Omit<ComponentProps<'div'>, 'color'> {
  variant?: TagVariant
  size?: TagSize
  colorScheme?: TagColorScheme
  label?: ReactNode
  // Decorative: both slots are aria-hidden, so put nothing in them that a
  // screen reader must hear (a count, a status) — that belongs in `label`.
  startIcon?: ReactNode
  endIcon?: ReactNode
  onRemove?: () => void
  /** Renders the "Selected" state (solid fill, white text). */
  isActive?: boolean
}

const splitProps = (props: Record<string, unknown>) => {
  const semantics: Record<string, unknown> = {}
  const rest: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) {
    const isSemantic =
      key.startsWith('aria-') || key === 'role' || key === 'tabIndex'
    ;(isSemantic ? semantics : rest)[key] = value
  }
  return { semantics, rest }
}

export const Tag = ({
  variant = 'filled',
  size = 'medium',
  colorScheme = 'blue',
  label,
  startIcon,
  endIcon,
  onRemove,
  isActive = false,
  className,
  onClick,
  ...props
}: TagProps) => {
  const { t } = useTranslation('ui-kit')

  const rootClassName = cn(
    styles.root,
    styles[variant],
    styles[colorScheme],
    styles[`size_${size}`],
    {
      [styles.selected]: isActive,
      [styles.clickable]: Boolean(onClick),
    },
    className,
  )

  const content = (
    <>
      {startIcon && (
        <span className={styles.icon} aria-hidden="true">
          {startIcon}
        </span>
      )}
      {label != null && <span className={styles.label}>{label}</span>}
      {endIcon && (
        <span className={styles.icon} aria-hidden="true">
          {endIcon}
        </span>
      )}
    </>
  )

  const remove = onRemove && (
    <IconButton
      size="small"
      colorScheme="grey"
      className={styles.remove}
      aria-label={t('common.button.remove')}
      onClick={(e) => {
        e.stopPropagation()
        onRemove()
      }}
    >
      <RiCloseLine aria-hidden />
    </IconButton>
  )

  if (!onClick) {
    return (
      <div className={rootClassName} {...props}>
        {content}
        {remove}
      </div>
    )
  }

  // onClick is typed for a div (TagProps); at runtime the target is the button.
  const onButtonClick =
    onClick as unknown as ComponentProps<'button'>['onClick']

  if (!remove) {
    return (
      <button
        type="button"
        className={cn(rootClassName, styles.button)}
        onClick={onButtonClick}
        {...(props as ComponentProps<'button'>)}
      >
        {content}
      </button>
    )
  }

  // A button can't hold the remove button, so the body and the remove control are
  // siblings. What describes the control (aria-*, role, tabIndex) goes on the
  // body button; layout and test hooks (id, style, data-*) stay on the root.
  const { semantics, rest } = splitProps(props)
  return (
    <div className={cn(rootClassName, styles.split)} {...rest}>
      <button
        type="button"
        className={cn(styles.button, styles.body)}
        onClick={onButtonClick}
        {...semantics}
      >
        {content}
      </button>
      {remove}
    </div>
  )
}
