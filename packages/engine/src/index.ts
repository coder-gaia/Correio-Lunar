import { control, ready, tick, type Direction, type Input, type Round } from './flight.ts'

export { launcher, pad, type Point, type Direction, type Round, type Input } from './flight.ts'
export type Language = 'pt-BR' | 'en'
export type State = { language: Language } & (
  | { screen: 'title' | 'guide' }
  | { screen: 'play' | 'paused', round: Round }
)
export type Action = 'guide' | 'back' | 'language' | 'pause' | Input

export const initialState: State = { screen: 'title', language: 'pt-BR' }

export function update(state: State, action: Action, direction?: Direction): State {
  if (action === 'language') {
    return { ...state, language: state.language === 'pt-BR' ? 'en' : 'pt-BR' }
  }

  const { screen, language } = state
  if (action === 'back') return screen === 'title' ? state : { screen: 'title', language }
  if (action === 'guide') return screen === 'title' ? { screen: 'guide', language } : state
  if (action === 'pause') {
    if (screen === 'play') return { ...state, screen: 'paused' }
    if (screen === 'paused') return { ...state, screen: 'play' }
    return state
  }
  if (screen === 'title' && action === 'launch') return { screen: 'play', language, round: ready() }
  if (screen !== 'play') return state
  const round = control(state.round, action, direction)
  return state.round === round ? state : { ...state, round }
}

export function step(state: State): State {
  if (state.screen !== 'play' || state.round.phase !== 'flight') return state
  return { ...state, round: tick(state.round) }
}

export const TICKS_PER_SECOND = 60

export function letterY(tick: number): number {
  const period = 2 * TICKS_PER_SECOND
  const phase = (tick % period) / period
  return Math.round(70 - 3 * Math.sin(phase * 2 * Math.PI))
}
