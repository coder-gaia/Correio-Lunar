import assert from 'node:assert/strict'
import test from 'node:test'
import { initialState, openingArc, step, title, update } from '../src/index.ts'
import { ground, routeIds, routes } from '../src/routes.ts'

function replay(route, { angle, power, nudge }, profile = initialState.profile) {
  let state = update({ ...title(profile), selected: route }, 'launch')
  const turns = (angle - state.round.angle) / 5
  const steps = power - state.round.power
  for (let i = 0; i < Math.abs(turns); i++) state = update(state, turns > 0 ? 'left' : 'right')
  for (let i = 0; i < Math.abs(steps); i++) state = update(state, steps > 0 ? 'up' : 'down')
  assert.equal(state.round.angle, angle)
  assert.equal(state.round.power, power)
  state = update(state, 'launch')
  const opening = []
  while (state.round.phase === 'flight') {
    if (state.round.ticks === nudge?.tick) state = update(state, 'launch', nudge.direction)
    state = step(state)
    const { round } = state
    if (round.ticks <= 60 && round.ticks % 6 === 0) opening.push(round.parcel)
  }
  return { state, round: state.round, opening }
}

for (const route of routeIds) {
  test(`${route} accepts the winning inputs and reveals only the opening second`, () => {
    const { winner, pad } = routes[route]
    const { state, round, opening } = replay(route, winner)
    assert.equal(round.phase, 'delivered')
    assert.ok(round.parcel.x >= pad.left && round.parcel.x <= pad.right)
    assert.equal(ground(route, round.parcel.x), pad.y)
    assert.deepEqual(openingArc(route), opening)
    assert.ok(opening.at(-1).x < pad.left)
    assert.equal(update(state, 'retry').round.route, route)
  })
}

test('deliveries award distinct stamps, advance with a fresh aim and return home after Farol', () => {
  let profile = initialState.profile
  for (const [i, route] of routeIds.entries()) {
    const { state } = replay(route, routes[route].winner, profile)
    profile = state.profile
    assert.deepEqual(profile.completedRoutes, routeIds.slice(0, i + 1))
    const next = update(state, 'launch')
    assert.deepEqual(next, i === routeIds.length - 1 ? title(profile) : update(title(profile), 'launch'))
  }
  assert.equal(replay('mare', routes.mare.winner, profile).state.profile, profile)
})

test('the moon blocks a throw that cleared Aurora', () => {
  const { round } = replay('mare', routes.aurora.winner)
  assert.equal(round.miss, 'moon')
  const { x, y, radius } = routes.mare.moon
  const distance = Math.hypot(round.parcel.x - x, round.parcel.y - y)
  assert.ok(distance >= radius && distance <= radius + 3)
})

test('the last approach needs a nudge, with room for an early or late tap', () => {
  const { angle, power, nudge } = routes.farol.winner
  assert.equal(replay('farol', { angle, power }).round.miss, 'collision')
  for (const tick of [nudge.tick - 15, nudge.tick + 15]) {
    const { round } = replay('farol', { angle, power, nudge: { ...nudge, tick } })
    assert.equal(round.phase, 'delivered')
  }
})
