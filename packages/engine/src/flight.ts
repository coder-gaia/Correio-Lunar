export type Direction = 'left' | 'right' | 'up' | 'down'
export type Input = Direction | 'launch' | 'retry'
export type Point = { x: number, y: number }
export type Round = {
  phase: 'aim' | 'flight' | 'miss' | 'delivered'
  angle: number
  power: number
  parcel: Point
  velocity: Point
  ticks: number
  nudge: Point | null
  trace: readonly Point[]
  miss: 'collision' | 'escape' | 'timeout' | null
}

export const launcher = { x: 38, y: 97 }
export const pad = { left: 112, right: 143, y: 96 }
export const flightLimit = 260
const halfHeight = 3

// Velocities use binary fractions of a pixel per tick. Only launch needs trig.
const gravity = 37 / 4096
const impulse = 860 / 4096

export function ready(angle = 50, power = 5): Round {
  return {
    phase: 'aim', angle, power, parcel: launcher, velocity: { x: 0, y: 0 },
    ticks: 0, nudge: null, trace: [], miss: null,
  }
}

function launch({ angle, power }: Round): Round {
  const radians = angle * Math.PI / 180
  const speed = (0.475 + power * 0.07) * 4096
  return {
    ...ready(angle, power), phase: 'flight', trace: [launcher],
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
    return { ...ready(angle, power), trace: phase === 'miss' ? round.trace : [] }
  }
  if (phase === 'flight') return input === 'launch' ? nudge(round, direction) : round
  if (phase === 'delivered') return input === 'launch' ? ready() : round
  if (input === 'launch') return launch(round)

  const aim = phase === 'miss' ? control(round, 'retry') : round
  switch (input) {
    case 'left': return { ...aim, angle: Math.min(80, angle + 5) }
    case 'right': return { ...aim, angle: Math.max(15, angle - 5) }
    case 'up': return { ...aim, power: Math.min(10, power + 1) }
    case 'down': return { ...aim, power: Math.max(1, power - 1) }
  }
}

// First solid pixel of each cliff column in aurora.png.
function ground(x: number): number {
  if (x <= 48) return 108
  if (x <= 58) return 108 + Math.round((x - 48) ** 2 / 3)
  if (x < 101) return Infinity
  if (x < pad.left) return pad.y + Math.round((pad.left - x) ** 2 / 3)
  return pad.y
}

export function tick(round: Round): Round {
  if (round.phase !== 'flight') return round
  const ticks = round.ticks + 1
  const velocity = { x: round.velocity.x, y: round.velocity.y + gravity }
  const parcel = { x: round.parcel.x + velocity.x, y: round.parcel.y + velocity.y }
  const trace = ticks % 7 === 0 ? [...round.trace, parcel] : round.trace
  const next = { ...round, ticks, velocity, parcel, trace }
  const x = Math.round(parcel.x)
  if (x < 0 || x >= 160 || parcel.y < 0 || parcel.y >= 144) {
    return { ...next, phase: 'miss', miss: 'escape' }
  }
  if (parcel.y + halfHeight >= ground(x)) {
    // A side impact below the lip of the pad cannot count as a landing.
    if (x >= pad.left && x <= pad.right && velocity.y > 0 &&
        round.parcel.y + halfHeight < pad.y) {
      return { ...next, phase: 'delivered', parcel: { x, y: pad.y - halfHeight } }
    }
    return { ...next, phase: 'miss', miss: 'collision' }
  }
  if (ticks >= flightLimit) return { ...next, phase: 'miss', miss: 'timeout' }
  return next
}
