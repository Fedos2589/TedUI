// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Button } from './Button'
import styles from './Button.module.scss'

describe('Button as a link', () => {
  it('renders an <a> with the kit classes when given href', () => {
    render(
      <Button href="/x" colorScheme="blue">
        Go
      </Button>,
    )

    const link = screen.getByRole('link', { name: 'Go' })
    expect(link.getAttribute('href')).toBe('/x')
    expect(link.classList.contains(styles.solid)).toBe(true)
    expect(link.classList.contains(styles.blue)).toBe(true)
  })

  it('keeps the ghost class', () => {
    render(
      <Button href="/x" variant="ghost">
        Go
      </Button>,
    )

    expect(
      screen.getByRole('link', { name: 'Go' }).classList.contains(styles.ghost),
    ).toBe(true)
  })

  it('passes target and rel through', () => {
    render(
      <Button href="/x" target="_blank" rel="noopener">
        Go
      </Button>,
    )

    const link = screen.getByRole('link', { name: 'Go' })
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener')
  })

  it('stops the click while loading', () => {
    render(
      <Button href="/x" loading>
        Go
      </Button>,
    )

    const notPrevented = fireEvent.click(screen.getByRole('link'))

    expect(notPrevented).toBe(false)
  })

  it('stays a button without href', () => {
    render(<Button>Go</Button>)

    expect(screen.getByRole('button', { name: 'Go' })).toBeTruthy()
  })

  it('marks the current nav link for assistive tech', () => {
    render(
      <Button href="/calendar" variant="nav" aria-current="page">
        Calendar
      </Button>,
    )

    expect(
      screen
        .getByRole('link', { name: 'Calendar' })
        .getAttribute('aria-current'),
    ).toBe('page')
  })
})

describe('Button nav', () => {
  it('takes the color of any scheme it is given, and none by default', () => {
    render(
      <>
        <Button variant="nav">Edit</Button>
        <Button variant="nav" colorScheme="red">
          Delete
        </Button>
        <Button variant="nav" colorScheme="blue">
          Open
        </Button>
      </>,
    )

    const classes = (name: string) =>
      screen.getByRole('button', { name }).classList
    expect(classes('Edit').contains(styles.black)).toBe(false)
    expect(classes('Edit').contains(styles.red)).toBe(false)
    expect(classes('Delete').contains(styles.red)).toBe(true)
    expect(classes('Open').contains(styles.blue)).toBe(true)
  })
})
