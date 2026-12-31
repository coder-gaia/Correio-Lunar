import assert from 'node:assert/strict'
import test from 'node:test'
import { initialState, step, title, update } from '@correio-lunar/engine'
import { createSound, effectFor } from '../src/sound.ts'

test('a launch and a single nudge sound once each, even across pause and resume', () => {
  const aim = update(initialState, 'launch')
  assert.equal(effectFor(initialState, aim), undefined)
  const flight = update(aim, 'launch')
  assert.equal(effectFor(aim, flight), 'launch')
  const paused = update(flight, 'pause')
  assert.equal(effectFor(paused, update(paused, 'pause')), undefined)
  const nudge = update(flight, 'launch')
  assert.equal(effectFor(flight, nudge), 'nudge')
  assert.equal(effectFor(nudge, update(nudge, 'launch')), undefined)
  assert.equal(effectFor(nudge, update(nudge, 'language')), undefined)
  assert.equal(effectFor(nudge, update(nudge, 'retry')), undefined)
})

test('the landing tick produces the outcome sound, and a retry stays quiet', () => {
  const aim = update(initialState, 'launch')
  for (const [start, outcome] of [[aim, 'miss'], [update(aim, 'up'), 'delivered']]) {
    let state = update(start, 'launch')
    const heard = []
    while (state.round.phase === 'flight') {
      const next = step(state)
      const effect = effectFor(state, next)
      if (effect) heard.push(effect)
      state = next
    }
    assert.deepEqual(heard, [outcome])
    assert.equal(effectFor(state, step(state)), undefined)
    assert.equal(effectFor(state, update(state, 'retry')), undefined)
    assert.equal(effectFor(state, update(state, 'launch')), outcome === 'miss' ? 'launch' : undefined)
  }
})

test('menus and muted play skip audio setup, and unavailable audio never blocks play', t => {
  const original = globalThis.AudioContext
  t.after(() => {
    if (original) globalThis.AudioContext = original
    else delete globalThis.AudioContext
  })
  let attempts = 0
  globalThis.AudioContext = class {
    constructor() {
      attempts++
      throw new Error('Audio unavailable')
    }
  }
  const sync = createSound()
  const home = title({ ...initialState.profile, music: false, effects: false })
  const aim = update(home, 'launch')
  sync(initialState, update(initialState, 'guide'))
  sync(home, aim)
  const paused = update(aim, 'pause')
  const enabled = update(paused, 'effects')
  sync(aim, paused)
  sync(paused, enabled)
  assert.equal(attempts, 0)
  const resumed = update(enabled, 'pause')
  sync(enabled, resumed)
  sync(resumed, update(resumed, 'launch'))
  assert.equal(attempts, 1)
})
