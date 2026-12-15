import { join } from 'node:path'

import { compile, compileString } from 'sass'
import { expect, test } from 'vitest'

const ROOT = join(__dirname, '..')

const css = (file: string) => compile(join(ROOT, file)).css

// Everything compiled inside @media (pointer: coarse) blocks, joined.
function coarseRules(source: string): string {
  return [...source.matchAll(/@media \(pointer: coarse\) \{([\s\S]*?)\n\}/g)]
    .map((m) => m[1])
    .join('\n')
}

test('touch-target emits the 44px area on coarse pointers only', () => {
  const out = compileString(
    `@use 'mixins' as *; .x { width: 20px; @include touch-target; }`,
    { loadPaths: [join(ROOT, 'styles')] },
  ).css
  expect(out).toMatch(/@media \(pointer: coarse\)/)
  expect(out).toMatch(/\.x::after/)
  expect(out).toMatch(/max\(100%, 44px\)/)
  // nothing outside the media query
  expect(out.split('@media')[0]).not.toContain('::after')
})

const families: Array<[string, string]> = [
  ['Button', 'Button/Button.module.scss'],
  ['IconButton', 'IconButton/IconButton.module.scss'],
  ['Switch', 'Switch/Switch.module.scss'],
  ['Tag', 'Tag/Tag.module.scss'],
  ['TabsRounded', 'TabsRounded/styles.module.scss'],
  ['Combobox', 'Combobox/Combobox.module.scss'],
  ['NavMobileHeader', 'NavMobileHeader/styles.module.scss'],
]

test.each(families)(
  '%s has a 44px hit area on touch screens',
  (_name, file) => {
    const rules = coarseRules(css(file))
    expect(rules).toMatch(/::after/)
    expect(rules).toMatch(/44px/)
  },
)

test('Button nav links are left alone (already full-row)', () => {
  expect(coarseRules(css('Button/Button.module.scss'))).toMatch(/:not\(\.nav\)/)
})

test('Tag: a split tag puts the area on its body, not over its remove button', () => {
  const rules = coarseRules(css('Tag/Tag.module.scss'))
  expect(rules).toMatch(/:not\(\.split\)::after/)
  expect(rules).toMatch(/\.body::after/)
})

test('TagSelect chips stand 12px apart on touch screens so the areas do not overlap', () => {
  expect(coarseRules(css('TagSelect/TagSelect.module.scss'))).toMatch(
    /gap: 12px/,
  )
})

test('a scrollable TabsRounded list does not grow a vertical scroll from the hit area', () => {
  expect(coarseRules(css('TabsRounded/styles.module.scss'))).toMatch(
    /overflow-y: hidden/,
  )
})

test('Tag: the body wins over the remove button area and stops at its own right edge', () => {
  const rules = coarseRules(css('Tag/Tag.module.scss'))
  expect(rules).toMatch(/\.body \{[^}]*z-index: 1/)
  expect(rules).toMatch(/\.body::after \{[^}]*width: 100%/)
})

test('DatePicker desktop month arrows stand 20px apart on touch screens', () => {
  expect(coarseRules(css('DatePicker/CalendarPanel.module.scss'))).toMatch(
    /\.navArrowsDesktop \{[^}]*gap: 20px/,
  )
})

test('TabsRounded small and medium rows keep their tabs apart on touch screens', () => {
  const rules = coarseRules(css('TabsRounded/styles.module.scss'))
  expect(rules).toMatch(/\.size_small \.list \{[^}]*gap: 20px 12px/)
  expect(rules).toMatch(/\.size_medium \.list \{[^}]*gap: 12px 4px/)
})

test('a touch-target element that is already positioned keeps its position', () => {
  const out = compileString(
    `@use 'mixins' as *; .x { position: absolute; @include touch-target(absolute); }`,
    { loadPaths: [join(ROOT, 'styles')] },
  ).css
  expect(coarseRules(out)).toMatch(/position: absolute/)
  expect(coarseRules(out)).not.toMatch(/position: relative/)
})

test('NavMobileHeader back button stays absolutely positioned on touch screens', () => {
  const rules = coarseRules(css('NavMobileHeader/styles.module.scss'))
  expect(rules).toMatch(/\.backButton \{[^}]*position: absolute/)
})

test('NavMobileHeader left-aligned back button anchors its own tap area', () => {
  const rules = coarseRules(css('NavMobileHeader/styles.module.scss'))
  expect(rules).toMatch(/\.alignLeft \.backButton \{[^}]*position: relative/)
})

// A tap leaves :hover stuck on a touch screen — an unselected chip then looks chosen
test('Tag hover colours apply only where there is a hover', () => {
  const out = css('Tag/Tag.module.scss')
  const outsideHoverMedia = out.replace(
    /@media \(hover: hover\) \{[\s\S]*?\n\}/g,
    '',
  )
  expect(out).toMatch(/@media \(hover: hover\)/)
  expect(outsideHoverMedia).not.toMatch(/:hover/)
})
