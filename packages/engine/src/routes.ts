export const routeIds = ['aurora', 'mare', 'farol'] as const
export type RouteId = typeof routeIds[number]
export type Point = { x: number, y: number }
export type Direction = 'left' | 'right' | 'up' | 'down'

export type Layout = {
  launcher: Point
  pad: { left: number, right: number, y: number }
  moon?: Point & { radius: number, fieldRadius: number, pull: number }
  spire?: Point
}

type Shot = { angle: number, power: number, nudge?: { tick: number, direction: Direction } }

type Route = Layout & {
  winner: Shot
  underpass?: Shot
  launchScale?: number
  timeLimit?: number
}

export const routes: Record<RouteId, Route> = {
  aurora: {
    launcher: { x: 38, y: 97 },
    pad: { left: 112, right: 143, y: 96 },
    winner: { angle: 50, power: 6 },
  },
  mare: {
    launcher: { x: 27, y: 95 },
    pad: { left: 118, right: 143, y: 95 },
    moon: { x: 79, y: 64, radius: 24, fieldRadius: 48, pull: 4.5 },
    launchScale: 1.2,
    winner: { angle: 75, power: 9 },
    underpass: { angle: 15, power: 1 },
  },
  farol: {
    launcher: { x: 24, y: 99 },
    pad: { left: 118, right: 142, y: 82 },
    spire: { x: 90, y: 39 },
    timeLimit: 270,
    winner: { angle: 70, power: 10, nudge: { tick: 120, direction: 'up' } },
  },
}

// The renderer and the simulation use the same first solid pixel in each column.
export function ground(route: RouteId | Layout, x: number): number {
  const { launcher, pad, spire } = typeof route === 'string' ? routes[route] : route
  const edge = x - launcher.x - 10
  if (edge <= 10) return launcher.y + 11 + Math.round(Math.max(0, edge) ** 2 / 3)
  const lip = pad.left - x
  const shelf = lip <= 11 ? pad.y + Math.round(Math.max(0, lip) ** 2 / 3) : Infinity
  if (!spire) return shelf
  const dx = x - spire.x
  const top = Math.min(
    shelf,
    spire.y + 4 * Math.abs(dx),
    spire.y + 41 + 5 * Math.abs(dx + 14),
    spire.y + 24 + 5 * Math.abs(dx - 12),
  )
  return top < 144 ? top : Infinity
}
