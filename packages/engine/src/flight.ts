import { ground, routes, type Direction, type Layout, type Point, type RouteId } from './routes.ts'

export type { Direction, Point } from './routes.ts'
export type Input = Direction | 'launch' | 'retry'
export type Round = {
  route: RouteId
  phase: 'aim' | 'flight' | 'miss' | 'delivered'
  angle: number
  power: number
  parcel: Point
  velocity: Point
  ticks: number
  nudge: Point | null
  trace: readonly Point[]
  miss: 'collision' | 'moon' | 'escape' | 'timeout' | null
}

export function flightLimit(route: RouteId): number {
  return routes[route].timeLimit ?? 260
}

const halfHeight = 3

// Velocities use binary fractions of a pixel per tick. Only launch needs trig.
const gravity = 37 / 4096
const impulse = 860 / 4096

export function ready(route: RouteId = 'aurora', angle = 50, power = 5): Round {
  return {
    route, phase: 'aim', angle, power, parcel: routes[route].launcher, velocity: { x: 0, y: 0 },
    ticks: 0, nudge: null, trace: [], miss: null,
  }
}

function launch({ route, angle, power }: Round): Round {
  const radians = angle * Math.PI / 180
  const speed = (0.475 + power * 0.07) * (routes[route].launchScale ?? 1) * 4096
  return {
    ...ready(route, angle, power), phase: 'flight', trace: [routes[route].launcher],
    velocity: {
      x: Math.round(Math.cos(radians) * speed) / 4096,
      y: -Math.round(Math.sin(radians) * speed) / 4096,
    },
  }
}

function nudge(round: Round, direction: Direction): Round {
  if (round.nudge) return round
  const velocity = { ...round.velocity }
  switch (direction) {
    case 'left': velocity.x -= impulse; break
    case 'right': velocity.x += impulse; break
    case 'up': velocity.y -= impulse; break
    case 'down': velocity.y += impulse; break
  }
  return { ...round, velocity, nudge: round.parcel }
}

export function control(round: Round, input: Input, direction: Direction = 'up'): Round {
  const { angle, power, phase } = round
  if (input === 'retry') {
    if (phase === 'aim') return round
    return { ...ready(round.route, angle, power), trace: phase === 'miss' ? round.trace : [] }
  }
  if (phase === 'flight') return input === 'launch' ? nudge(round, direction) : round
  if (phase === 'delivered') return round
  if (input === 'launch') return launch(round)

  const aim = phase === 'miss' ? control(round, 'retry') : round
  switch (input) {
    case 'left': return { ...aim, angle: Math.min(80, angle + 5) }
    case 'right': return { ...aim, angle: Math.max(15, angle - 5) }
    case 'up': return { ...aim, power: Math.min(10, power + 1) }
    case 'down': return { ...aim, power: Math.max(1, power - 1) }
  }
}

// Sample only the opening second. The player still chooses any mid-flight adjustment.
export function openingArc(route: RouteId, { angle, power } = routes[route].winner): readonly Point[] {
  let shot = launch(ready(route, angle, power))
  const points: Point[] = []
  while (shot.phase === 'flight' && shot.ticks < 60) {
    shot = tick(shot)
    if (shot.ticks % 6 === 0) points.push(shot.parcel)
  }
  return points
}

// At the edge of the field the radial force fades to zero. Quantize each
// component just like launch velocity so a replay follows the same path.
function accelerate(round: Round, moon: Layout['moon']): Point {
  const { x, y } = round.velocity
  if (!moon) return { x, y: y + gravity }
  const dx = moon.x - round.parcel.x
  const dy = moon.y - round.parcel.y
  const distanceSquared = dx * dx + dy * dy
  const strength = moon.pull * Math.max(0, 1 - distanceSquared / moon.fieldRadius ** 2)
  return {
    x: x + Math.round(dx * strength) / 4096,
    y: y + gravity + Math.round(dy * strength) / 4096,
  }
}

// The dark disc in the lighthouse sky is the timing marker for the suggested throw.
export function nudgeCue(round: Round) {
  if (round.route !== 'farol' || round.phase !== 'flight' || round.nudge) return null
  const { angle, power } = routes.farol.winner
  if (round.angle !== angle || round.power !== power) return null
  const dx = round.parcel.x - 61
  const dy = round.parcel.y - 29
  if (dx ** 2 + dy ** 2 <= 18 ** 2) return 'now'
  return dx < 0 ? 'wait' : 'late'
}

export function tick(round: Round, layout: Layout = routes[round.route]): Round {
  if (round.phase !== 'flight') return round
  const ticks = round.ticks + 1
  const velocity = accelerate(round, layout.moon)
  const parcel = { x: round.parcel.x + velocity.x, y: round.parcel.y + velocity.y }
  const trace = ticks % 7 === 0 ? [...round.trace, parcel] : round.trace
  const next = { ...round, ticks, velocity, parcel, trace }
  const x = Math.round(parcel.x)
  if (x < 0 || x >= 160 || parcel.y < 0 || parcel.y >= 144) {
    return { ...next, phase: 'miss', miss: 'escape' }
  }
  const { pad, moon } = layout
  if (moon && (parcel.x - moon.x) ** 2 + (parcel.y - moon.y) ** 2 <= (moon.radius + halfHeight) ** 2) {
    return { ...next, phase: 'miss', miss: 'moon' }
  }
  if (parcel.y + halfHeight >= ground(layout, x)) {
    // A side impact below the lip of the pad cannot count as a landing.
    if (x >= pad.left && x <= pad.right && velocity.y > 0 &&
        round.parcel.y + halfHeight < pad.y) {
      return { ...next, phase: 'delivered', parcel: { x, y: pad.y - halfHeight } }
    }
    return { ...next, phase: 'miss', miss: 'collision' }
  }
  if (ticks >= flightLimit(round.route)) return { ...next, phase: 'miss', miss: 'timeout' }
  return next
}
