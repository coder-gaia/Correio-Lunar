import { initialState, routeIds, type Profile } from '@correio-lunar/engine'

const key = 'correio-lunar:save:v1'
type Store = Pick<Storage, 'getItem' | 'setItem'>

function decode(raw: string): Profile | null {
  const record = JSON.parse(raw)
  if (record?.version !== 1) return null
  const { language, completedRoutes, music, effects } = record
  if (language !== 'pt-BR' && language !== 'en') return null
  if (typeof music !== 'boolean' || typeof effects !== 'boolean') return null
  if (!Array.isArray(completedRoutes) || completedRoutes.length > routeIds.length ||
      !completedRoutes.every(id => routeIds.includes(id)) ||
      new Set(completedRoutes).size !== completedRoutes.length) return null
  return { language, completedRoutes, music, effects }
}

export function openSave(getStore: () => Store = () => window.localStorage) {
  let store: Store | undefined
  let profile = initialState.profile
  try {
    const candidate = getStore()
    const raw = candidate.getItem(key)
    const restored = raw === null ? profile : decode(raw)
    // Leave damaged records and unknown versions untouched.
    if (restored) {
      profile = restored
      store = candidate
    }
  } catch {
    // Accessing localStorage itself can throw, as can parsing a damaged save.
  }

  return {
    profile,
    get persistent() { return store !== undefined },
    write(next: Profile) {
      if (!store) return
      try {
        store.setItem(key, JSON.stringify({ version: 1, ...next }))
      } catch {
        store = undefined
      }
    },
  }
}
