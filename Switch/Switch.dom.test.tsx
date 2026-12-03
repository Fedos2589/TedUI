// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Switch } from './index'

describe('Switch', () => {
  it('is a switch named by its label and reports its state', () => {
    render(<Switch checked label="Email" onCheckedChange={vi.fn()} />)

    const sw = screen.getByRole('switch', { name: 'Email' })
    expect(sw.getAttribute('aria-checked')).toBe('true')
  })

  it('toggles by click and by Space', async () => {
    const onCheckedChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Switch
        checked={false}
        label="Email"
        onCheckedChange={onCheckedChange}
      />,
    )

    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('switch'))
    await user.keyboard(' ')
    await user.click(screen.getByRole('switch'))

    expect(onCheckedChange).toHaveBeenCalledTimes(2)
    expect(onCheckedChange.mock.calls[0][0]).toBe(true)
  })

  it('stays where the parent put it until the parent changes it', async () => {
    const onCheckedChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Switch
        checked={false}
        label="Email"
        onCheckedChange={onCheckedChange}
      />,
    )

    await user.click(screen.getByRole('switch'))

    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe(
      'false',
    )
  })

  it('ignores clicks when disabled', async () => {
    const onCheckedChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Switch
        checked={false}
        disabled
        label="Email"
        onCheckedChange={onCheckedChange}
      />,
    )

    await user.click(screen.getByRole('switch'))

    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('is busy and ignores clicks while pending', async () => {
    const onCheckedChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Switch
        checked={false}
        pending
        label="Email"
        onCheckedChange={onCheckedChange}
      />,
    )

    const sw = screen.getByRole('switch')
    await user.click(sw)
    await user.keyboard(' ')

    expect(sw.getAttribute('aria-busy')).toBe('true')
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it("toggles by a click on the label, also with the consumer's own id", async () => {
    const onCheckedChange = vi.fn()
    const user = userEvent.setup()
    render(
      <Switch
        id="email"
        checked={false}
        label="Email"
        onCheckedChange={onCheckedChange}
      />,
    )

    await user.click(screen.getByText('Email'))

    expect(screen.getByRole('switch').id).toBe('email')
    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('describes the switch by a hint of 0, not leaving it undescribed', () => {
    render(<Switch checked label="Email" hint={0} onCheckedChange={vi.fn()} />)

    const id = screen.getByRole('switch').getAttribute('aria-describedby')
    expect(document.getElementById(id!)?.textContent).toBe('0')
  })

  it('describes the switch with its hint', () => {
    render(
      <Switch
        checked
        label="Email"
        hint="Reminders"
        onCheckedChange={vi.fn()}
      />,
    )

    const id = screen.getByRole('switch').getAttribute('aria-describedby')
    expect(document.getElementById(id!)?.textContent).toBe('Reminders')
  })
})
