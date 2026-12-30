import { control, ready, tick, type Direction, type Input, type Round } from './flight.ts'

export { launcher, pad, type Point, type Direction, type Round, type Input } from './flight.ts'
export type Language = 'pt-BR' | 'en'
export const routeIds = ['aurora'] as const
export type Profile = {
  language: Language
  completedRoutes: readonly (typeof routeIds[number])[]
  music: boolean
  effects: boolean
}
export type State = { profile: Profile } & (
  | { screen: 'title' | 'guide' }
  | { screen: 'play' | 'paused', round: Round }
)
export type Action = 'guide' | 'back' | 'language' | 'pause' | 'music' | 'effects' | Input

export const initialState: State = {
  screen: 'title',
  profile: { language: 'pt-BR', completedRoutes: [], music: true, effects: true },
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

  if (action === 'back') return screen === 'title' ? state : { screen: 'title', profile }
  if (action === 'guide') return screen === 'title' ? { screen: 'guide', profile } : state
  if (action === 'pause') {
    if (screen === 'play') return { ...state, screen: 'paused' }
    if (screen === 'paused') return { ...state, screen: 'play' }
    return state
  }
  if (screen === 'title' && action === 'launch') return { screen: 'play', profile, round: ready() }
  if (screen !== 'play') return state
  const round = control(state.round, action, direction)
  return state.round === round ? state : { ...state, round }
}

export function step(state: State): State {
  if (state.screen !== 'play' || state.round.phase !== 'flight') return state
  const round = tick(state.round)
  const { profile } = state
  if (round.phase === 'delivered' && !profile.completedRoutes.includes('aurora')) {
    const completedRoutes = [...profile.completedRoutes, 'aurora'] as const
    return { ...state, round, profile: { ...profile, completedRoutes } }
  }
  return { ...state, round }
}

export const TICKS_PER_SECOND = 60

export function letterY(tick: number): number {
  const period = 2 * TICKS_PER_SECOND
  const phase = (tick % period) / period
  return Math.round(70 - 3 * Math.sin(phase * 2 * Math.PI))
}
