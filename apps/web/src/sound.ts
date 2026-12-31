import type { RouteId, State } from '@correio-lunar/engine'

const effects = ['launch', 'nudge', 'miss', 'delivered'] as const
type Effect = typeof effects[number]

// Compare transitions so a redraw, language change or resumed flight stays quiet.
export function effectFor(before: State, after: State): Effect | undefined {
  if (before.screen !== 'play' || after.screen !== 'play') return
  const { phase, nudge } = after.round
  if (phase === 'flight' && before.round.phase !== 'flight') return 'launch'
  if (phase === 'flight' && nudge && !before.round.nudge) return 'nudge'
  if (before.round.phase === 'flight' && (phase === 'miss' || phase === 'delivered')) return phase
}

function mixer(context: AudioContext) {
  const buffers = new Map<string, Promise<AudioBuffer | undefined>>()
  let route: RouteId | undefined
  let music: AudioBufferSourceNode | undefined
  let effect: AudioBufferSourceNode | undefined
  let sequence = 0
  const backing = context.createGain()
  backing.gain.value = 0.4
  backing.connect(context.destination)

  function load(url: URL) {
    let buffer = buffers.get(url.href)
    if (!buffer) {
      buffer = fetch(url)
        .then(response => response.arrayBuffer())
        .then(bytes => context.decodeAudioData(bytes))
        .catch(() => undefined)
      buffers.set(url.href, buffer)
    }
    return buffer
  }

  const clip = (id: Effect) => load(new URL(`./audio/${id}.wav`, import.meta.url))

  async function score(id?: RouteId) {
    if (route === id) return
    route = id
    music?.stop()
    music = undefined
    if (!id) return
    const buffer = await load(new URL(`./audio/${id}.mp3`, import.meta.url))
    // A slow decode can finish after a different delivery has started.
    if (!buffer || route !== id || music) return
    music = context.createBufferSource()
    music.buffer = buffer
    music.loop = true
    music.connect(backing)
    music.start()
  }

  async function playEffect(id?: Effect) {
    const request = ++sequence
    effect?.stop()
    effect = undefined
    if (!id) return
    const buffer = await clip(id)
    if (!buffer || request !== sequence) return
    effect = context.createBufferSource()
    effect.buffer = buffer
    effect.connect(context.destination)
    effect.start()
  }

  return (before: State, after: State) => {
    if (after.screen !== 'play') {
      void playEffect()
      if (after.screen !== 'paused' || !after.profile.music) void score()
      // Suspending freezes the loop at its exact position, including on tab blur.
      if (before.screen === 'play') void context.suspend().catch(() => {})
      return
    }
    const { music, effects: enabled } = after.profile
    if (before.screen !== 'play' && (music || enabled)) {
      void context.resume().catch(() => {})
      if (enabled) for (const id of effects) void clip(id)
    }
    void score(music ? after.round.route : undefined)
    const id = effectFor(before, after)
    if (enabled && id) void playEffect(id)
    else if (after.round.phase === 'aim' && before.screen === 'play' && before.round.phase !== 'aim') {
      void playEffect()
    }
  }
}

export function createSound() {
  let sync: ReturnType<typeof mixer> | undefined
  return (before: State, after: State) => {
    if (!sync) {
      // Entering play always follows a button press or keyboard action.
      if (after.screen !== 'play' || before.screen === 'play' ||
          (!after.profile.music && !after.profile.effects)) return
      try {
        sync = mixer(new AudioContext())
      } catch {
        return // The game remains playable when audio is unavailable.
      }
    }
    sync(before, after)
  }
}
