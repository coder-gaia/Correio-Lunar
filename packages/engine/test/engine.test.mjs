import assert from 'node:assert/strict'
import test from 'node:test'
import { hasAllStamps, initialState, letterY, TICKS_PER_SECOND, title, update } from '../src/index.ts'

test('starts on the title in Brazilian Portuguese', () => {
  assert.equal(initialState.screen, 'title')
  assert.deepEqual(initialState.profile, { language: 'pt-BR', completedRoutes: [], music: true, effects: true })
})

test('opening the guide and going back are idempotent', () => {
  const guide = update(initialState, 'guide')
  assert.deepEqual(guide, { ...initialState, screen: 'guide' })
  assert.equal(update(guide, 'guide'), guide)
  assert.deepEqual(update(guide, 'back'), initialState)
  assert.equal(update(initialState, 'back'), initialState)
})

test('the picker wraps, survives navigation and opens the first unfinished route on reload', () => {
  const last = update(initialState, 'left')
  assert.equal(last.selected, 'farol')
  assert.deepEqual(update(last, 'right'), initialState)
  assert.deepEqual(update(update(last, 'guide'), 'back'), last)
  const play = update(last, 'launch')
  assert.equal(play.round.route, 'farol')
  assert.deepEqual(update(update(play, 'pause'), 'back'), last)
  const saved = { ...initialState.profile, completedRoutes: ['aurora', 'farol'] }
  assert.equal(title(saved).selected, 'mare')
})

test('only a completed title screen can reopen the postcard', () => {
  const incomplete = title({ ...initialState.profile, completedRoutes: ['aurora', 'mare'] })
  assert.equal(hasAllStamps(incomplete.profile), false)
  assert.equal(update(incomplete, 'postcard'), incomplete)
  const profile = { ...initialState.profile, music: false, completedRoutes: ['farol', 'aurora', 'mare'] }
  assert.ok(hasAllStamps(profile))
  const home = update(title(profile), 'right')
  const postcard = update(home, 'postcard')
  assert.deepEqual(postcard, { ...home, screen: 'postcard' })
  assert.deepEqual(update(postcard, 'back'), home)
  assert.deepEqual(update(postcard, 'launch'), update(title(profile), 'launch'))
  assert.equal(update(postcard, 'language').profile.language, 'en')
  for (const state of [postcard, update(home, 'guide'), update(home, 'launch')]) {
    assert.equal(update(state, 'postcard'), state)
  }
})

test('hints work while aiming or paused and never change the throw', () => {
  const play = update(initialState, 'launch')
  const paused = update(play, 'pause')
  const hinted = update(update(paused, 'hint'), 'pause')
  assert.equal(hinted.hint, true)
  assert.equal(hinted.round, play.round)
  assert.deepEqual(update(hinted, 'hint'), play)
  const flight = update(hinted, 'launch')
  assert.equal(update(flight, 'hint'), flight)
  assert.deepEqual(flight.round, update(play, 'launch').round)
  assert.deepEqual(update(flight, 'retry'), hinted)
})

test('language changes preserve the screen and survive navigation', () => {
  const english = update(initialState, 'language')
  assert.equal(english.screen, 'title')
  assert.equal(english.profile.language, 'en')
  const guide = update(english, 'guide')
  assert.deepEqual(guide, { ...english, screen: 'guide' })
  assert.deepEqual(update(guide, 'back'), english)
  assert.deepEqual(update(guide, 'language'), { ...initialState, screen: 'guide' })
})

test('music and effects preferences are independent and survive returning home', () => {
  const paused = update(update(initialState, 'launch'), 'pause')
  const quiet = update(paused, 'music')
  assert.equal(quiet.profile.music, false)
  assert.equal(quiet.profile.effects, true)
  const home = update(update(update(quiet, 'effects'), 'language'), 'back')
  assert.deepEqual(home.profile, { language: 'en', completedRoutes: [], music: false, effects: false })
  assert.equal(update(home, 'launch').profile, home.profile)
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
