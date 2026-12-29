export type Language = 'pt-BR' | 'en'
export type Screen = 'title' | 'guide'
export type State = { screen: Screen, language: Language }
export type Action = 'guide' | 'back' | 'language'

export const initialState: State = { screen: 'title', language: 'pt-BR' }

export function update(state: State, action: Action): State {
  if (action === 'language') {
    return { ...state, language: state.language === 'pt-BR' ? 'en' : 'pt-BR' }
  }

  const screen = action === 'guide' ? 'guide' : 'title'
  return state.screen === screen ? state : { ...state, screen }
}

export const TICKS_PER_SECOND = 60

export function letterY(tick: number): number {
  const period = 2 * TICKS_PER_SECOND
  const phase = (tick % period) / period
  return Math.round(70 - 3 * Math.sin(phase * 2 * Math.PI))
}
