import assert from 'node:assert/strict'
import test from 'node:test'
import { initialState, letterY, TICKS_PER_SECOND, update } from '../src/index.ts'

test('starts on the title in Brazilian Portuguese', () => {
  assert.deepEqual(initialState, { screen: 'title', language: 'pt-BR' })
})

test('opening the guide and going back are idempotent', () => {
  const guide = update(initialState, 'guide')
  assert.deepEqual(guide, { screen: 'guide', language: 'pt-BR' })
  assert.equal(update(guide, 'guide'), guide)
  assert.deepEqual(update(guide, 'back'), initialState)
  assert.equal(update(initialState, 'back'), initialState)
})

test('language changes preserve the screen and survive navigation', () => {
  const english = update(initialState, 'language')
  assert.deepEqual(english, { screen: 'title', language: 'en' })
  const guide = update(english, 'guide')
  assert.deepEqual(guide, { screen: 'guide', language: 'en' })
  assert.deepEqual(update(guide, 'back'), english)
  assert.deepEqual(update(guide, 'language'), { screen: 'guide', language: 'pt-BR' })
})

test('the letter loops every two seconds without skipping a pixel', () => {
  assert.equal(TICKS_PER_SECOND, 60)
  const period = TICKS_PER_SECOND * 2
  const positions = Array.from({ length: period }, (_, tick) => letterY(tick))
  assert.equal(Math.min(...positions), 67)
  assert.equal(Math.max(...positions), 73)
  for (const [tick, y] of positions.entries()) {
    assert.ok(Number.isInteger(y))
    assert.ok(Math.abs(letterY(tick + 1) - y) <= 1)
    assert.equal(letterY(tick + period), y)
  }
})
