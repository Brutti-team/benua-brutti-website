import test from 'node:test'
import assert from 'node:assert/strict'
import { scrollToSection } from '../src/section-scroll.js'

function setup(delta, reduced = false) {
  const calls = []
  globalThis.window = Object.assign(new EventTarget(), {
    innerHeight: 800, scrollY: 0,
    matchMedia: () => ({ matches: reduced }),
    scrollTo: options => calls.push(['scrollTo', options.behavior]),
  })
  const section = {
    getBoundingClientRect: () => ({ top: delta }),
    scrollIntoView: options => calls.push(['scrollIntoView', options.behavior]),
    animate: (_, options) => calls.push(['animate', options.duration]),
  }
  return { calls, section }
}

test('far navigation avoids viewport screenshots and finishes immediately', () => {
  const { calls, section } = setup(5000)
  let done = 0
  scrollToSection(section, () => done++)
  assert.deepEqual(calls, [['scrollIntoView', 'instant'], ['animate', 180]])
  assert.equal(done, 1)
})

test('short navigation uses native smooth scrolling and settles once', () => {
  const { calls, section } = setup(600)
  let done = 0
  const cancel = scrollToSection(section, () => done++)
  assert.deepEqual(calls, [['scrollIntoView', 'smooth']])
  window.dispatchEvent(new Event('scrollend'))
  cancel()
  assert.equal(done, 1)
})

test('user input interrupts short scrolling and cleans listeners', () => {
  const { calls, section } = setup(600)
  let done = 0
  scrollToSection(section, () => done++)
  window.dispatchEvent(new Event('wheel'))
  window.dispatchEvent(new Event('wheel'))
  assert.deepEqual(calls, [['scrollIntoView', 'smooth'], ['scrollTo', 'instant']])
  assert.equal(done, 1)
})

test('reduced motion skips animation at any distance', () => {
  const { calls, section } = setup(5000, true)
  let done = 0
  scrollToSection(section, () => done++)
  assert.deepEqual(calls, [['scrollIntoView', 'instant']])
  assert.equal(done, 1)
})
