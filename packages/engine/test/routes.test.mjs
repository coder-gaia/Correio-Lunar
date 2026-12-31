import assert from 'node:assert/strict'
import test from 'node:test'
import { initialState, openingArc, opensPostcard, step, title, update } from '../src/index.ts'
import { control, ready, tick } from '../src/flight.ts'
import { ground, routeIds, routes } from '../src/routes.ts'

function replay(route, shot, profile = initialState.profile) {
  return deliver(update({ ...title(profile), selected: route }, 'launch'), shot)
}

function deliver(state, { angle, power, nudge }) {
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

test('the first trip and a full replay each reach the postcard after Farol', () => {
  let next = update(initialState, 'launch')
  for (const firstTrip of [true, false]) {
    for (const [i, route] of routeIds.entries()) {
      assert.deepEqual(next.round, ready(route))
      const { state } = deliver(next, routes[route].winner)
      assert.deepEqual(state.profile.completedRoutes, firstTrip ? routeIds.slice(0, i + 1) : routeIds)
      if (!firstTrip) assert.equal(state.profile, next.profile)
      assert.equal(opensPostcard(state), route === 'farol')
      next = update(state, 'launch')
    }
    assert.equal(next.screen, 'postcard')
    const replay = update(next, 'launch')
    assert.equal(replay.profile, next.profile)
    next = replay
  }
})

test('the third distinct stamp opens the postcard even when earned out of order', () => {
  for (const route of ['aurora', 'mare']) {
    const earned = routeIds.filter(id => id !== route)
    const profile = { ...initialState.profile, completedRoutes: earned }
    const { state } = replay(route, routes[route].winner, profile)
    assert.deepEqual(state.profile.completedRoutes, [...earned, route])
    const resumed = update(update(update(state, 'pause'), 'language'), 'pause')
    assert.ok(opensPostcard(resumed))
    const card = update(resumed, 'launch')
    assert.equal(card.screen, 'postcard')
    assert.equal(card.profile.language, 'en')
    assert.equal(card.selected, route)
    const retry = update(state, 'retry')
    const again = deliver(retry, routes[route].winner)
    assert.equal(again.round.phase, 'delivered')
    assert.equal(opensPostcard(again.state), false)
  }
})

test('delivering to Farol early returns to the first unfinished route', () => {
  const { state } = replay('farol', routes.farol.winner)
  assert.equal(opensPostcard(state), false)
  assert.deepEqual(update(state, 'launch'), title(state.profile))
})

test('the moon blocks a throw that cleared Aurora', () => {
  const { round } = replay('mare', routes.aurora.winner)
  assert.equal(round.miss, 'moon')
  const { x, y, radius } = routes.mare.moon
  const distance = Math.hypot(round.parcel.x - x, round.parcel.y - y)
  assert.ok(distance >= radius && distance <= radius + 3)
})

test('the lunar field pulls inward on every side and leaves distant shots alone', () => {
  const { x, y, fieldRadius } = routes.mare.moon
  const shot = control(ready('mare'), 'launch')
  assert.ok(shot.velocity.x > control(ready('aurora'), 'launch').velocity.x)
  const velocity = (dx, dy) => tick({
    ...shot, parcel: { x: x + dx, y: y + dy }, velocity: { x: 0, y: 0 },
  }).velocity
  const outside = velocity(0, -fieldRadius - 1)
  assert.deepEqual(velocity(-fieldRadius, 0), outside)
  assert.ok(velocity(-34, 0).x > 0)
  assert.ok(velocity(34, 0).x < 0)
  assert.ok(velocity(0, -34).y > outside.y)
  assert.ok(velocity(0, 34).y < 0)
})

test('both Maré hints lead around the moon, with a visible upward bend on the low pass', () => {
  const { moon, winner, underpass } = routes.mare
  for (const shot of [winner, underpass]) {
    const { round, opening } = replay('mare', shot)
    assert.equal(round.phase, 'delivered')
    assert.equal(round.nudge, null)
    assert.deepEqual(openingArc('mare', shot), opening)
    const crossing = round.trace.find(p => p.x >= moon.x)
    if (shot === winner) {
      assert.ok(crossing.y < moon.y - moon.radius)
    } else {
      assert.ok(crossing.y > moon.y + moon.radius)
      assert.ok(round.trace.some(p => p.x > crossing.x && p.y < crossing.y - 15))
    }
  }
})

test('the last approach needs a nudge, with room for an early or late tap', () => {
  const { angle, power, nudge } = routes.farol.winner
  assert.equal(replay('farol', { angle, power }).round.miss, 'collision')
  for (const tick of [30, nudge.tick - 15, nudge.tick + 15]) {
    const { round } = replay('farol', { angle, power, nudge: { ...nudge, tick } })
    assert.equal(round.phase, 'delivered')
  }
})
