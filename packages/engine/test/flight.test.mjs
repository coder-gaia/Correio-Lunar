import assert from 'node:assert/strict'
import test from 'node:test'
import { initialState, routes, step, TICKS_PER_SECOND, update } from '../src/index.ts'
import { flightLimit } from '../src/flight.ts'

const aim = update(initialState, 'launch')
const { pad } = routes.aurora

function press(state, action, count) {
  for (let i = 0; i < count; i++) state = update(state, action)
  return state
}

function advance(state, ticks = flightLimit(state.round.route)) {
  for (let i = 0; i < ticks; i++) state = step(state)
  return state
}

test('aim and power advance one step at a time and stop at both limits', () => {
  assert.equal(update(aim, 'left').round.angle, 55)
  assert.equal(update(aim, 'right').round.angle, 45)
  assert.equal(update(aim, 'up').round.power, 6)
  assert.equal(update(aim, 'down').round.power, 4)
  assert.equal(press(aim, 'left', 20).round.angle, 80)
  assert.equal(press(aim, 'right', 20).round.angle, 15)
  assert.equal(press(aim, 'up', 20).round.power, 10)
  assert.equal(press(aim, 'down', 20).round.power, 1)
})

test('one extra step of power lands on the pad without a nudge', () => {
  const stronger = update(aim, 'up')
  const result = advance(update(stronger, 'launch'))
  const { parcel, phase, nudge } = result.round
  assert.equal(phase, 'delivered')
  assert.ok(parcel.x >= pad.left && parcel.x <= pad.right)
  assert.equal(nudge, null)
  assert.deepEqual(update(result, 'retry').round, stronger.round)
})

test('a landing awards one permanent stamp, including across retries and replays', () => {
  const flight = update(update(aim, 'up'), 'launch')
  const delivered = advance(flight)
  assert.deepEqual(delivered.profile.completedRoutes, ['aurora'])
  assert.equal(advance(flight, delivered.round.ticks - 1).profile, initialState.profile)
  const retry = update(delivered, 'retry')
  const again = advance(update(retry, 'launch'))
  assert.equal(again.round.phase, 'delivered')
  assert.equal(again.profile, delivered.profile)
  const home = update(update(again, 'pause'), 'back')
  assert.equal(home.profile, delivered.profile)
  const miss = advance(update(update(home, 'launch'), 'launch'))
  assert.equal(miss.round.phase, 'miss')
  assert.equal(miss.profile, delivered.profile)
})

test('the default throw hits the cliff and its trail survives until the next launch', () => {
  const flight = update(aim, 'launch')
  const miss = advance(flight)
  assert.equal(miss.round.phase, 'miss')
  assert.equal(miss.round.miss, 'collision')
  assert.ok(miss.round.trace.length > 1)
  const retry = update(miss, 'retry')
  assert.deepEqual(retry.round, { ...aim.round, trace: miss.round.trace })
  const stronger = update(retry, 'up')
  assert.deepEqual(stronger.round.trace, miss.round.trace)
  assert.deepEqual(update(stronger, 'launch'), update(update(aim, 'up'), 'launch'))
})

test('a weak throw escapes below the gap', () => {
  const result = advance(update(press(aim, 'down', 4), 'launch'))
  assert.equal(result.round.phase, 'miss')
  assert.equal(result.round.miss, 'escape')
})

test('a steep throw that stays on screen times out at the flight limit', () => {
  const high = press(press(aim, 'left', 6), 'up', 5)
  const last = advance(update(high, 'launch'), flightLimit(high.round.route) - 1)
  assert.equal(last.round.phase, 'flight')
  const result = step(last)
  assert.equal(result.round.phase, 'miss')
  assert.equal(result.round.miss, 'timeout')
})

test('a single upward or rightward nudge can rescue the default throw', () => {
  const flight = advance(update(aim, 'launch'), TICKS_PER_SECOND)
  const up = update(flight, 'launch')
  assert.deepEqual(up, update(flight, 'launch', 'up'))
  assert.ok(step(up).round.parcel.y < step(flight).round.parcel.y)
  assert.equal(advance(up).round.phase, 'delivered')
  const right = update(flight, 'launch', 'right')
  assert.ok(step(right).round.parcel.x > step(flight).round.parcel.x)
  assert.equal(advance(right).round.phase, 'delivered')
  const later = advance(right, 10)
  assert.deepEqual(update(later, 'launch', 'down'), later)
})

test('retry clears motion, trace and spent nudge during flight', () => {
  const flight = advance(update(aim, 'launch'), TICKS_PER_SECOND)
  const nudged = update(flight, 'launch', 'left')
  assert.deepEqual(update(nudged, 'retry'), aim)
})

test('pause and language changes preserve the shot and its nudge', () => {
  const flight = update(advance(update(aim, 'launch'), TICKS_PER_SECOND), 'launch')
  const english = update(flight, 'language')
  assert.equal(english.profile.language, 'en')
  assert.deepEqual(english.round, flight.round)
  const paused = update(english, 'pause')
  assert.equal(paused.screen, 'paused')
  assert.deepEqual(advance(paused), paused)
  const resumed = update(update(paused, 'language'), 'pause')
  assert.deepEqual(resumed, flight)
  assert.equal(advance(resumed).round.phase, 'delivered')
})
