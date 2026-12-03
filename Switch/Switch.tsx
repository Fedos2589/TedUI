'use client'

import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { ComponentProps, ReactNode, useId } from 'react'
import cn from 'classnames'
import styles from './Switch.module.scss'
import { Typography } from '../Typography'
import { Spinner } from '../Spinner/Spinner'

export type SwitchSize = 'small' | 'medium' | 'large'

export interface SwitchProps extends Omit<
  ComponentProps<typeof BaseSwitch.Root>,
  | 'checked'
  | 'defaultChecked'
  | 'onCheckedChange'
  | 'children'
  | 'readOnly'
  // the component wires these itself
  | 'render'
  | 'nativeButton'
  | 'aria-labelledby'
> {
  // Controlled only: «on» is what the parent says, a click just asks for it.
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  size?: SwitchSize
  label: ReactNode
  // 'start': label on the left, switch on the right — a settings row.
  labelPlacement?: 'start' | 'end'
  // Waiting for the parent to confirm: busy, a spinner in the thumb, clicks ignored.
  pending?: boolean
  hint?: ReactNode
}

export const Switch = ({
  checked,
  onCheckedChange,
  label,
  size = 'medium',
  labelPlacement = 'start',
  pending = false,
  hint,
  disabled,
  className,
  id: idProp,
  'aria-describedby': describedBy,
  ...props
}: SwitchProps) => {
  const id = useId()
  const labelId = `${id}-label`
  const controlId = idProp ?? `${id}-control`
  const hintId = `${id}-hint`
  const hasHint = hint != null && hint !== false

  const text = (
    <span className={styles.text}>
      <label id={labelId} htmlFor={controlId} className={styles.label}>
        <Typography variant="t2">{label}</Typography>
      </label>
      {hasHint && (
        <Typography variant="t3" id={hintId} className={styles.hint}>
          {hint}
        </Typography>
      )}
    </span>
  )

  const control = (
    <BaseSwitch.Root
      id={controlId}
      className={cn(styles.root, styles[size])}
      nativeButton
      render={<button type="button" />}
      checked={checked}
      onCheckedChange={(next) => {
        if (!pending) onCheckedChange(next)
      }}
      disabled={disabled}
      aria-busy={pending || undefined}
      aria-labelledby={labelId}
      aria-describedby={
        [hasHint && hintId, describedBy].filter(Boolean).join(' ') || undefined
      }
      {...props}
    >
      <BaseSwitch.Thumb className={styles.thumb}>
        {pending && <Spinner size="small" />}
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  )

  return (
    <div
      className={cn(
        styles.wrapper,
        {
          [styles.start]: labelPlacement === 'start',
          [styles.disabled]: disabled,
          [styles.pending]: pending,
        },
        className,
      )}
    >
      {labelPlacement === 'start' ? text : control}
      {labelPlacement === 'start' ? control : text}
    </div>
  )
}
