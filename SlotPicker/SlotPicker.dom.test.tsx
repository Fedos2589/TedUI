// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SlotPicker, type SlotPickerProps } from './SlotPicker'

afterEach(cleanup)

const days = [
  { id: 'd1', weekday: 'Mon', number: '1', today: true },
  { id: 'd2', weekday: 'Tue', number: '2' },
  { id: 'd3', weekday: 'Wed', number: '3', empty: true },
]
const slots = [
  { id: 's1', label: '10:00' },
  { id: 's2', label: '11:00', disabled: true },
  { id: 's3', label: '12:00', hint: 'free 3 of 10' },
]

const setup = (props: Partial<SlotPickerProps> = {}) => {
  const onDayChange = vi.fn()
  const onChange = vi.fn()
  render(
    <SlotPicker
      days={days}
      day="d1"
      onDayChange={onDayChange}
      slots={slots}
      value="s1"
      onChange={onChange}
      emptyText="Nothing free"
      daysLabel="Days"
      slotsLabel="Times"
      {...props}
    />,
  )
  return { onDayChange, onChange }
}

describe('SlotPicker', () => {
  it('exposes days and times as radios, one checked each', () => {
    setup()
    const dayRadios = screen.getAllByRole('radio', { name: /Mon|Tue|Wed/ })
    expect(dayRadios.map((r) => r.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
    ])
    expect(
      screen.getByRole('radio', { name: /10:00/ }).getAttribute('aria-checked'),
    ).toBe('true')
    expect(
      screen.getByRole('radio', { name: /12:00.*free 3 of 10/ }),
    ).toBeTruthy()
  })

  it('arrow keys move between days and select them', () => {
    const { onDayChange } = setup()
    const group = screen.getByRole('radiogroup', { name: 'Days' })
    const first = screen.getAllByRole('radio', { name: /Mon/ })[0]
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(onDayChange).toHaveBeenCalledWith('d2')
    expect(group.contains(document.activeElement)).toBe(true)
  })

  it('arrow keys skip a disabled time', () => {
    const { onChange } = setup()
    const first = screen.getByRole('radio', { name: /10:00/ })
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('s3')
  })

  it('a disabled time cannot be picked', () => {
    const { onChange } = setup()
    fireEvent.click(screen.getByRole('radio', { name: /11:00/ }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('only the checked option is in the tab order', () => {
    setup()
    expect(screen.getByRole('radio', { name: /10:00/ }).tabIndex).toBe(0)
    expect(screen.getByRole('radio', { name: /12:00/ }).tabIndex).toBe(-1)
  })

  it('shows the empty text and keeps an empty day selectable', () => {
    const { onDayChange } = setup({ day: 'd3', slots: [], value: null })
    expect(screen.getByText('Nothing free')).toBeTruthy()
    fireEvent.click(screen.getAllByRole('radio', { name: /Tue/ })[0])
    expect(onDayChange).toHaveBeenCalledWith('d2')
  })

  it('shows a month above the day that carries one, and names the day with it', () => {
    setup({
      days: [
        { id: 'd1', weekday: 'Mon', number: '30', month: 'Jan' },
        { id: 'd2', weekday: 'Tue', number: '31' },
        { id: 'd3', weekday: 'Wed', number: '1', month: 'Feb' },
      ],
    })
    expect(screen.getByText('Jan')).toBeTruthy()
    expect(screen.getAllByText(/^(Jan|Feb)$/).length).toBe(2)
    const described = screen
      .getByRole('radio', { name: /Wed/ })
      .getAttribute('aria-describedby')
    const month = document.getElementById(described ?? '')
    expect(month?.textContent).toBe('Feb')
    expect(month?.getAttribute('aria-hidden')).toBe('true')
    expect(
      screen
        .getByRole('radio', { name: /Tue/ })
        .getAttribute('aria-describedby'),
    ).toBeNull()
  })

  it('builds month ids that survive a day id with spaces', () => {
    setup({
      days: [{ id: 'a b', weekday: 'Mon', number: '1', month: 'Jan' }],
      day: 'a b',
    })
    const id = screen
      .getByRole('radio', { name: /Mon/ })
      .getAttribute('aria-describedby')
    expect(id).not.toMatch(/\s/)
  })

  it('sets a time hint in t4 or larger, never t6', () => {
    setup()
    const hint = screen.getByText('free 3 of 10')
    expect(hint.className).toMatch(/t4/)
    expect(hint.className).not.toMatch(/t6/)
  })

  describe('keepHeight', () => {
    const daysWithSlots = [
      { ...days[0], slots },
      { ...days[1], slots: [{ id: 't1', label: '09:00' }] },
      { ...days[2], slots: [] },
    ]

    it("exposes only the selected day's times and makes the others inert", () => {
      setup({ days: daysWithSlots, keepHeight: true })
      expect(screen.getAllByRole('radiogroup', { name: 'Times' }).length).toBe(
        1,
      )
      const hidden = document.querySelector('[inert]')
      expect(hidden?.textContent).toBe('09:00')
      expect(hidden?.getAttribute('aria-hidden')).toBe('true')
    })

    it('still picks a time on the selected day', () => {
      const { onChange } = setup({ days: daysWithSlots, keepHeight: true })
      fireEvent.click(screen.getByRole('radio', { name: /12:00/ }))
      expect(onChange).toHaveBeenCalledWith('s3')
    })
  })
})
