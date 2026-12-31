import assert from 'node:assert/strict'
import { control, flightLimit, ready, tick } from '../src/flight.ts'
import { routeIds, routes } from '../src/routes.ts'

// Probe nearby geometry offline. Never randomize the layouts during play.
let seed = 0x4c554e41
function offset() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed % 5 - 2
}

function variation({ launcher, pad, moon, spire }) {
  const dx = offset()
  return {
    launcher,
    pad: { left: pad.left + dx, right: pad.right + dx, y: pad.y + offset() },
    moon: moon && { ...moon, x: moon.x + offset(), y: moon.y + offset() },
    spire: spire && { x: spire.x + offset(), y: spire.y + offset() },
  }
}

function replay(route, layout, { angle, power, nudge }) {
  let round = control(ready(route, angle, power), 'launch')
  while (round.phase === 'flight') {
    if (round.ticks === nudge?.tick) round = control(round, 'launch', nudge.direction)
    round = tick(round, layout)
  }
  return round.phase === 'delivered'
}

function survey(route, layout) {
  let direct = 0
  for (let angle = 15; angle <= 80; angle += 5) {
    for (let power = 1; power <= 10; power++) {
      if (replay(route, layout, { angle, power })) direct++
    }
  }

  // Count consecutive successful inputs on either side of the intended cue.
  const { winner } = routes[route]
  const { nudge } = winner
  const delivered = replay(route, layout, winner)
  if (!nudge) return { direct, valid: delivered }
  const works = tick => replay(route, layout, { ...winner, nudge: { ...nudge, tick } })
  let first = nudge.tick
  let last = nudge.tick
  while (first > 0 && works(first - 1)) first--
  while (last < flightLimit(route) - 1 && works(last + 1)) last++
  const valid = delivered && !direct && first <= nudge.tick - 15 && last >= nudge.tick + 15
  return { direct, valid, first, last }
}

for (const route of routeIds) {
  const layout = routes[route]
  const { angle, power, nudge } = layout.winner
  const result = survey(route, layout)
  assert.ok(result.valid, `${route} failed its replay or timing check`)
  if (layout.underpass) {
    const { angle, power } = layout.underpass
    assert.ok(replay(route, layout, layout.underpass), `${route} failed its lower approach`)
    console.log(`${route} below the moon ${angle}° ${power}/10`)
  }
  const alternatives = Array.from({ length: 4 }, () => survey(route, variation(layout)))
  const count = alternatives.filter(option => option.valid).length
  const timing = nudge ? `, ${nudge.direction} at tick ${nudge.tick} (window ${result.first}–${result.last})` : ''
  console.log(`${route} ${angle}° ${power}/10${timing}, ${result.direct}/140 direct hits, ${count}/4 viable variants`)
}
