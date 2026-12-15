'use client'

import cn from 'classnames'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Typography } from '../Typography'
import { moveWithArrows, tabStopId } from './radioNavigation'
import styles from './SlotPicker.module.scss'

export interface SlotPickerDay {
  id: string
  weekday: string
  number: string
  today?: boolean
  // Ready text for the month, shown above the day: set it on the first day shown and on the 1st
  month?: string
  // Dimmed, still selectable: the list below then shows `emptyText`
  empty?: boolean
  // Only read with `keepHeight`, for the days that are not selected
  slots?: SlotPickerSlot[]
}

export interface SlotPickerSlot {
  id: string
  label: string
  hint?: string
  disabled?: boolean
}

export interface SlotPickerProps {
  days: SlotPickerDay[]
  day: string
  onDayChange: (id: string) => void
  slots: SlotPickerSlot[]
  value: string | null
  onChange: (id: string) => void
  emptyText: string
  daysLabel: string
  slotsLabel: string
  // The times area is as tall as the tallest day's, so switching days moves nothing
  // below it. Needs `slots` on every day; the selected day uses the `slots` prop.
  keepHeight?: boolean
  className?: string
}

type SlotListProps = Pick<
  SlotPickerProps,
  'slots' | 'value' | 'onChange' | 'emptyText' | 'slotsLabel'
>

const SlotList = ({
  slots,
  value,
  onChange,
  emptyText,
  slotsLabel,
}: SlotListProps) => {
  const slotStop = tabStopId(slots, value)
  if (slots.length === 0) {
    return (
      <Typography
        variant="t4"
        color="grey-500"
        component="p"
        className={styles.empty}
      >
        {emptyText}
      </Typography>
    )
  }
  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- same as the days group
    <div
      role="radiogroup"
      aria-label={slotsLabel}
      className={styles.slots}
      onKeyDown={moveWithArrows}
    >
      {slots.map((s) => (
        <button
          key={s.id}
          type="button"
          role="radio"
          aria-checked={s.id === value}
          disabled={s.disabled}
          tabIndex={s.id === slotStop ? 0 : -1}
          data-selected={s.id === value ? '' : undefined}
          className={styles.slot}
          onClick={() => onChange(s.id)}
        >
          <Typography variant="bh5" component="span" className={styles.text}>
            {s.label}
          </Typography>
          {s.hint && (
            <Typography
              variant="t4"
              component="span"
              className={cn(styles.text, styles.hint)}
            >
              {s.hint}
            </Typography>
          )}
        </button>
      ))}
    </div>
  )
}

type Overflow = { start: boolean; end: boolean }

// Which edges of the day row hide more days: the fade shows only there
const useOverflow = (daysCount: number) => {
  const ref = useRef<HTMLDivElement>(null)
  const [overflow, setOverflow] = useState<Overflow>({
    start: false,
    end: false,
  })
  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    const next = {
      start: el.scrollLeft > 1,
      end: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    }
    setOverflow((prev) =>
      prev.start === next.start && prev.end === next.end ? prev : next,
    )
  }, [])
  // Watching the row itself covers the window resizing, a sheet or sidebar changing its
  // width, fonts loading and the days being replaced
  useEffect(() => {
    const el = ref.current
    if (!el) return
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [update, daysCount])
  return { ref, overflow, update }
}

export const SlotPicker = ({
  days,
  day,
  onDayChange,
  slots,
  value,
  onChange,
  emptyText,
  daysLabel,
  slotsLabel,
  keepHeight,
  className,
}: SlotPickerProps) => {
  const dayStop = tabStopId(days, day)
  const { ref: daysRef, overflow, update } = useOverflow(days.length)
  const monthIdPrefix = useId()
  // Days without a month keep an empty line, so every button in the row sits at one height
  const hasMonths = days.some((d) => d.month)

  return (
    <div className={cn(styles.root, className)}>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- focus lives on the radios inside; the group only catches their bubbling keys */}
      <div
        role="radiogroup"
        ref={daysRef}
        aria-label={daysLabel}
        className={styles.days}
        data-fade-start={overflow.start ? '' : undefined}
        data-fade-end={overflow.end ? '' : undefined}
        onScroll={update}
        onKeyDown={moveWithArrows}
      >
        {days.map((d, i) => (
          <div key={d.id} className={styles.cell}>
            {hasMonths && (
              <Typography
                variant="t4"
                color="grey-500"
                component="span"
                // read once, as the day's description; aria-hidden still lets describedby use it
                aria-hidden
                id={d.month ? `${monthIdPrefix}-${i}` : undefined}
                className={styles.month}
              >
                {d.month}
              </Typography>
            )}
            <button
              type="button"
              role="radio"
              aria-checked={d.id === day}
              aria-describedby={d.month ? `${monthIdPrefix}-${i}` : undefined}
              tabIndex={d.id === dayStop ? 0 : -1}
              data-selected={d.id === day ? '' : undefined}
              data-empty={d.empty ? '' : undefined}
              data-today={d.today ? '' : undefined}
              className={styles.day}
              onClick={() => onDayChange(d.id)}
            >
              <Typography variant="t6" component="span" className={styles.text}>
                {d.weekday}
              </Typography>
              <Typography
                variant="bh5"
                component="span"
                className={styles.text}
              >
                {d.number}
              </Typography>
            </button>
          </div>
        ))}
      </div>
      {keepHeight ? (
        <div className={styles.stack}>
          {days.map((d) => (
            <div
              key={d.id}
              className={styles.layer}
              data-hidden={d.id === day ? undefined : ''}
              aria-hidden={d.id === day ? undefined : true}
              inert={d.id !== day}
            >
              <SlotList
                slots={d.id === day ? slots : (d.slots ?? [])}
                value={value}
                onChange={onChange}
                emptyText={emptyText}
                slotsLabel={slotsLabel}
              />
            </div>
          ))}
        </div>
      ) : (
        <SlotList
          slots={slots}
          value={value}
          onChange={onChange}
          emptyText={emptyText}
          slotsLabel={slotsLabel}
        />
      )}
    </div>
  )
}
