'use client'

import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { ComponentProps, ReactNode, useId } from 'react'
import cn from 'classnames'
import styles from './Switch.module.scss'
import { Typography } from '../Typography'
import { Spinner } from '../Spinner/Spinner'

export interface SwitchProps extends Omit<
  ComponentProps<typeof BaseSwitch.Root>,
  'checked' | 'defaultChecked' | 'onCheckedChange' | 'children' | 'readOnly'
> {
  // Controlled only: «on» is what the parent says, a click just asks for it.
  checked: boolean
  onCheckedChange: (checked: boolean) => void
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
  labelPlacement = 'start',
  pending = false,
  hint,
  disabled,
  className,
  'aria-describedby': describedBy,
  ...props
}: SwitchProps) => {
  const id = useId()
  const labelId = `${id}-label`
  const controlId = `${id}-control`
  const hintId = `${id}-hint`

  const text = (
    <span className={styles.text}>
      <label id={labelId} htmlFor={controlId} className={styles.label}>
        <Typography variant="t2">{label}</Typography>
      </label>
      {hint && (
        <Typography variant="t3" id={hintId} className={styles.hint}>
          {hint}
        </Typography>
      )}
    </span>
  )

  const control = (
    <BaseSwitch.Root
      id={controlId}
      className={styles.root}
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
        [hint && hintId, describedBy].filter(Boolean).join(' ') || undefined
      }
      {...props}
    >
      <BaseSwitch.Thumb className={styles.thumb}>
        {pending && <Spinner size="small" className={styles.spinner} />}
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  )

  return (
    <div
      className={cn(
        styles.wrapper,
        { [styles.disabled]: disabled, [styles.pending]: pending },
        className,
      )}
    >
      {labelPlacement === 'start' ? text : control}
      {labelPlacement === 'start' ? control : text}
    </div>
  )
}
