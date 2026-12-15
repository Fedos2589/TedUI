// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { PhoneNumberField } from './PhoneNumberField'

describe('PhoneNumberField country button', () => {
  // The visible text is "+7"; a name that doesn't start with it fails WCAG
  // 2.5.3 (label in name) for voice-control users saying "click plus seven".
  it('starts its accessible name with the visible calling code', () => {
    render(
      <PhoneNumberField
        country="RU"
        nationalNumber=""
        countries={[{ code: 'RU', callingCode: '7', name: 'Russia' }]}
        onCountryChange={vi.fn()}
        onNationalNumberChange={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('combobox', {
        name: '+7, common.title.select_country: Russia',
      }),
    ).toBeTruthy()
  })

  // A `country` outside the narrowed list has no calling code to show.
  it('leaves the code out when the country is not in the list', () => {
    render(
      <PhoneNumberField
        country="US"
        nationalNumber=""
        countries={[{ code: 'RU', callingCode: '7', name: 'Russia' }]}
        onCountryChange={vi.fn()}
        onNationalNumberChange={vi.fn()}
      />,
    )

    expect(
      screen.getByRole('combobox', { name: 'common.title.select_country: US' }),
    ).toBeTruthy()
  })
})

describe('PhoneNumberField colorScheme', () => {
  const renderField = (colorScheme?: 'white' | 'grey') =>
    render(
      <PhoneNumberField
        country="RU"
        nationalNumber=""
        colorScheme={colorScheme}
        countries={[{ code: 'RU', callingCode: '7', name: 'Russia' }]}
        onCountryChange={vi.fn()}
        onNationalNumberChange={vi.fn()}
      />,
    ).container

  it('is grey by default', () => {
    const container = renderField()
    expect(container.querySelector('[class*="scheme-grey"]')).toBeTruthy()
    expect(container.querySelector('[class*="scheme-white"]')).toBeNull()
  })

  it('passes white to the input', () => {
    const container = renderField('white')
    expect(container.querySelector('[class*="scheme-white"]')).toBeTruthy()
  })
})

describe('PhoneNumberField size', () => {
  const sizeClass = (container: HTMLElement) =>
    container.querySelector('[class*="controlWrapper"]')?.className ?? ''

  it('is the big field by default, the height of a medium Input when asked', () => {
    const props = {
      country: 'RU' as const,
      countries: [{ code: 'RU' as const, callingCode: '7', name: 'Russia' }],
      nationalNumber: '',
      onCountryChange: vi.fn(),
      onNationalNumberChange: vi.fn(),
    }
    const big = render(<PhoneNumberField {...props} />)
    expect(sizeClass(big.container)).toContain('size-big')
    big.unmount()

    const medium = render(<PhoneNumberField {...props} size="medium" />)
    expect(sizeClass(medium.container)).toContain('size-medium')
  })
})
