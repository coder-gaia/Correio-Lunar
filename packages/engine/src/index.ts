import { control, ready, tick, type Direction, type Input, type Round } from './flight.ts'
import { routeIds, type RouteId } from './routes.ts'

export { openingArc, type Point, type Direction, type Round, type Input } from './flight.ts'
export { routeIds, routes, type RouteId } from './routes.ts'
export type Language = 'pt-BR' | 'en'
export type Profile = {
  language: Language
  completedRoutes: readonly RouteId[]
  music: boolean
  effects: boolean
}
export type State = { profile: Profile } & (
  | { screen: 'title', selected: RouteId }
  | { screen: 'guide', selected: RouteId }
  | { screen: 'postcard', selected: RouteId }
  | { screen: 'play' | 'paused', round: Round, hint: boolean, newStamp: boolean }
)
export type Action = 'guide' | 'postcard' | 'back' | 'language' | 'pause' | 'hint' | 'music' | 'effects' | Input

export function title(profile: Profile): State {
  const selected = routeIds.find(id => !profile.completedRoutes.includes(id)) ?? routeIds[0]
  return { screen: 'title', profile, selected }
}

export const initialState = title({ language: 'pt-BR', completedRoutes: [], music: true, effects: true })

function startRoute(profile: Profile, route: RouteId): State {
  return { screen: 'play', profile, round: ready(route), hint: false, newStamp: false }
}

export function canHint(round: Round): boolean {
  return round.phase === 'aim' || round.phase === 'miss'
}

export function hasAllStamps(profile: Profile): boolean {
  return routeIds.every(route => profile.completedRoutes.includes(route))
}

// Any route can finish the collection. Replays follow the normal route order.
export function opensPostcard(state: State): boolean {
  return state.screen === 'play' && state.round.phase === 'delivered' &&
    hasAllStamps(state.profile) && (state.newStamp || state.round.route === routeIds.at(-1))
}

export function update(state: State, action: Action, direction?: Direction): State {
  const { screen, profile } = state
  if (action === 'language') {
    const language = profile.language === 'pt-BR' ? 'en' : 'pt-BR'
    return { ...state, profile: { ...profile, language } }
  }
  if (action === 'music' || action === 'effects') {
    if (screen !== 'paused') return state
    return { ...state, profile: { ...profile, [action]: !profile[action] } }
  }

  if (action === 'back') {
    if (screen === 'title') return state
    if (screen === 'guide' || screen === 'postcard') return { ...state, screen: 'title' }
    return { screen: 'title', profile, selected: state.round.route }
  }
  if (action === 'guide') return screen === 'title' ? { ...state, screen: 'guide' } : state
  if (action === 'postcard') {
    return screen === 'title' && hasAllStamps(profile) ? { ...state, screen: 'postcard' } : state
  }
  if (screen === 'postcard') return action === 'launch' ? startRoute(profile, routeIds[0]) : state
  if (screen === 'title') {
    if (action === 'launch') return startRoute(profile, state.selected)
    if (action === 'left' || action === 'right') {
      const index = routeIds.indexOf(state.selected) + (action === 'left' ? -1 : 1)
      return { ...state, selected: routeIds[(index + routeIds.length) % routeIds.length] }
    }
    return state
  }
  if (screen === 'guide') return state
  if (action === 'pause') {
    return { ...state, screen: screen === 'play' ? 'paused' : 'play' }
  }
  if (action === 'hint') {
    return canHint(state.round) ? { ...state, hint: !state.hint } : state
  }
  if (screen !== 'play') return state
  if (action === 'launch' && state.round.phase === 'delivered') {
    if (opensPostcard(state)) return { screen: 'postcard', profile, selected: state.round.route }
    const next = routeIds[routeIds.indexOf(state.round.route) + 1]
    return next ? startRoute(profile, next) : title(profile)
  }
  const round = control(state.round, action, direction)
  return state.round === round ? state : { ...state, round, newStamp: false }
}

export function step(state: State): State {
  if (state.screen !== 'play' || state.round.phase !== 'flight') return state
  const round = tick(state.round)
  const { profile } = state
  if (round.phase === 'delivered' && !profile.completedRoutes.includes(round.route)) {
    const completedRoutes = [...profile.completedRoutes, round.route]
    return { ...state, round, newStamp: true, profile: { ...profile, completedRoutes } }
  }
  return { ...state, round }
}

export const TICKS_PER_SECOND = 60

export function letterY(tick: number): number {
  const period = 2 * TICKS_PER_SECOND
  const phase = (tick % period) / period
  return Math.round(70 - 3 * Math.sin(phase * 2 * Math.PI))
}
