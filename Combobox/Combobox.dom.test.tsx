// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Modal } from '../Modal/Modal'
import { Combobox } from './Combobox'

const trigger = <button aria-label="Pick">Pick</button>

describe('Combobox names', () => {
  it('names the popup search field of a custom trigger', async () => {
    render(<Combobox options={['a', 'b']} trigger={trigger} />)

    fireEvent.click(screen.getByRole('combobox', { name: 'Pick' }))

    expect(
      await screen.findByRole('combobox', {
        name: 'common.placeholder.search',
      }),
    ).toBeTruthy()
  })

  it('translates the empty state', async () => {
    render(<Combobox options={[]} inputValue="zzz" trigger={trigger} />)

    fireEvent.click(screen.getByRole('combobox', { name: 'Pick' }))

    expect(await screen.findByText('common.text.noOptions')).toBeTruthy()
  })

  it('keeps emptyValue={null} as "show nothing"', async () => {
    render(
      <Combobox
        options={[]}
        inputValue="zzz"
        emptyValue={null}
        trigger={trigger}
      />,
    )

    fireEvent.click(screen.getByRole('combobox', { name: 'Pick' }))

    const popup = await screen.findByRole('dialog')
    await waitFor(() => expect(popup.hasAttribute('data-empty')).toBe(true))
    // let the empty slot render before asserting nothing is in it
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(screen.queryByText('common.text.noOptions')).toBeNull()
  })

  // The attribute, not the computed name: Modal still renders an empty
  // Dialog.Title that aria-labelledby points at, so the name only resolves
  // once Modal renders the title conditionally (plan task 8).
  it('labels the mobile sheet when there is no label', async () => {
    render(<Combobox options={['a']} forceMobile trigger={trigger} />)

    fireEvent.click(screen.getByRole('combobox', { name: 'Pick' }))

    const dialog = await screen.findByRole('dialog')
    expect(dialog.getAttribute('aria-label')).toBe('common.action.show_options')
  })
})

describe('mobile Combobox keyboard', () => {
  const setup = () =>
    render(<Combobox options={['a', 'b']} forceMobile label="Pick" />)

  it('is a combobox that announces its popup', () => {
    setup()
    const field = screen.getByRole('combobox')
    expect(field.getAttribute('aria-haspopup')).toBe('dialog')
    expect(field.getAttribute('aria-expanded')).toBe('false')
  })

  it.each(['Enter', ' ', 'ArrowDown'])('opens with %j', async (key) => {
    setup()
    const field = screen.getByRole('combobox')
    field.focus()

    fireEvent.keyDown(field, { key })

    expect(await screen.findByRole('dialog')).toBeTruthy()
    expect(field.getAttribute('aria-expanded')).toBe('true')
  })

  it('gives focus back to the field when closed, and opens again', async () => {
    setup()
    const field = screen.getByRole('combobox')
    fireEvent.keyDown(field, { key: 'Enter' })

    fireEvent.click(
      await screen.findByRole('button', { name: 'common.action.close' }),
    )

    await waitFor(() => expect(document.activeElement).toBe(field))
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(await screen.findByRole('dialog')).toBeTruthy()
  })
})

describe('mobile Combobox focus after picking', () => {
  it('returns focus to the field when an option is chosen', async () => {
    render(<Combobox options={['a', 'b']} forceMobile label="Pick" />)
    const field = screen.getByRole('combobox')
    field.focus()
    fireEvent.keyDown(field, { key: 'Enter' })

    fireEvent.click(await screen.findByRole('option', { name: 'a' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(document.activeElement).toBe(field)
  })

  it('points aria-controls at the open dialog', async () => {
    render(<Combobox options={['a']} forceMobile label="Pick" />)
    const field = screen.getByRole('combobox')
    expect(field.getAttribute('aria-controls')).toBeNull()

    fireEvent.keyDown(field, { key: 'Enter' })

    const dialog = await screen.findByRole('dialog')
    expect(field.getAttribute('aria-controls')).toBe(dialog.id)
  })
})

describe.each([
  ['desktop', {}],
  ['mobile', { forceMobile: true }],
])('%s Combobox isItemDisabled', (_name, extra) => {
  const options = ['Anna', 'Boris', 'Vika']
  const isItemDisabled = (o: string) => o === 'Vika'

  const open = async (onValueChange = vi.fn()) => {
    render(
      <Combobox
        options={options}
        label="Pick"
        isItemDisabled={isItemDisabled}
        onValueChange={onValueChange}
        {...extra}
      />,
    )
    const field = screen.getByRole('combobox')
    if ('forceMobile' in extra) fireEvent.keyDown(field, { key: 'Enter' })
    else
      fireEvent.click(
        screen.getByRole('button', { name: 'common.action.show_options' }),
      )
    await screen.findByRole('option', { name: 'Vika' })
    return onValueChange
  }

  it('marks the disabled item aria-disabled and ignores a click on it', async () => {
    const onValueChange = await open()

    const vika = screen.getByRole('option', { name: 'Vika' })
    expect(vika.getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(vika)

    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('still selects an enabled item', async () => {
    const onValueChange = await open()

    fireEvent.click(screen.getByRole('option', { name: 'Anna' }))

    expect(onValueChange).toHaveBeenCalledWith('Anna', expect.anything())
  })

  it('does not select the disabled item with the keyboard', async () => {
    const onValueChange = await open()
    const inputs = screen.getAllByRole('combobox')
    const input = inputs[inputs.length - 1]

    for (let i = 0; i < 3; i++) fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onValueChange).not.toHaveBeenCalledWith('Vika', expect.anything())
  })
})

describe('mobile Combobox search', () => {
  const many = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

  it('opens empty even when an option is already chosen', async () => {
    const onInputValueChange = vi.fn()
    render(
      <Combobox
        options={many}
        forceMobile
        label="Pick"
        value="c"
        inputValue="c"
        onInputValueChange={onInputValueChange}
      />,
    )
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    await screen.findByRole('dialog')
    expect(onInputValueChange).toHaveBeenCalledWith('')
  })

  it('has no search for 7 options or fewer', async () => {
    render(<Combobox options={many.slice(0, 7)} forceMobile label="Pick" />)
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    await screen.findByRole('dialog')
    expect(
      screen.queryByPlaceholderText('common.placeholder.search'),
    ).toBeNull()
    expect(screen.getAllByRole('option').length).toBe(7)
  })

  it('has a search for 8 options, and `searchThreshold` moves the line', async () => {
    const { unmount } = render(
      <Combobox options={many} forceMobile label="Pick" />,
    )
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    await screen.findByRole('dialog')
    expect(
      screen.getByPlaceholderText('common.placeholder.search'),
    ).toBeTruthy()
    unmount()

    render(
      <Combobox options={many} forceMobile label="Pick" searchThreshold={8} />,
    )
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    await screen.findByRole('dialog')
    expect(
      screen.queryByPlaceholderText('common.placeholder.search'),
    ).toBeNull()
  })

  it('keeps the search when the app filters on its server (filter={null})', async () => {
    render(
      <Combobox
        options={['a', 'b', 'c']}
        filter={null}
        forceMobile
        label="Pick"
      />,
    )
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    await screen.findByRole('dialog')
    expect(
      screen.getByPlaceholderText('common.placeholder.search'),
    ).toBeTruthy()
  })

  it('without a search field the list still takes arrows and Enter', async () => {
    const onValueChange = vi.fn()
    render(
      <Combobox
        options={['a', 'b', 'c']}
        forceMobile
        label="Pick"
        onValueChange={onValueChange}
      />,
    )
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' })
    await screen.findByRole('dialog')
    const inputs = screen.getAllByRole('combobox')
    const input = inputs[inputs.length - 1]
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onValueChange).toHaveBeenCalledWith('a', expect.anything())
  })
})

describe('desktop Combobox shows the chosen option', () => {
  it('writes the chosen option into the field from the first render', () => {
    render(<Combobox options={['Anna', 'Boris']} value="Anna" label="Master" />)

    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe(
      'Anna',
    )
  })

  it('follows a value the app changes', () => {
    const { rerender } = render(
      <Combobox options={['Anna', 'Boris']} value="Anna" label="Master" />,
    )

    rerender(
      <Combobox options={['Anna', 'Boris']} value="Boris" label="Master" />,
    )

    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe(
      'Boris',
    )
  })
})

describe('Combobox across the breakpoint', () => {
  it('keeps the chosen label in the field when a phone becomes a desktop', () => {
    const props = { options: ['Lena', 'Maša'], value: 'Lena', label: 'Master' }
    const { rerender } = render(<Combobox {...props} forceMobile />)
    rerender(<Combobox {...props} forceMobile={false} />)

    expect(
      (screen.getByRole('combobox', { name: 'Master' }) as HTMLInputElement)
        .value,
    ).toBe('Lena')
  })
})

describe('Combobox inside a Modal on a phone', () => {
  const phone = () =>
    (
      window as unknown as { happyDOM: { setViewport: (v: object) => void } }
    ).happyDOM.setViewport({ width: 390, height: 844 })

  it('opens a sheet on its own, but no sheet over a dialog', async () => {
    phone()
    const alone = render(<Combobox options={['a']} label="Alone" />)
    await waitFor(() =>
      expect(screen.getByRole('combobox').getAttribute('aria-haspopup')).toBe(
        'dialog',
      ),
    )
    alone.unmount()

    render(
      <Modal isVisible title="Dialog">
        <Combobox options={['a']} label="Inside" />
      </Modal>,
    )
    const field = await screen.findByRole('combobox', { name: 'Inside' })
    expect(field.getAttribute('aria-haspopup')).not.toBe('dialog')
  })
})
