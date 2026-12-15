import { join } from 'node:path'

import { compile, compileString } from 'sass'
import { expect, test } from 'vitest'

const ROOT = join(__dirname, '..')

const css = (file: string) => compile(join(ROOT, file)).css

// A rule block `selector { … }` nested in @media (pointer: coarse), as compiled.
function coarseRules(source: string): string {
  const match = source.match(/@media \(pointer: coarse\) \{([\s\S]*?)\n\}/)
  return match ? match[1] : ''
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
