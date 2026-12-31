import '@fontsource-variable/space-grotesk'
import '@fontsource/space-mono/latin-700.css'
import './style.css'
import {
  canHint, hasAllStamps, opensPostcard, routeIds, step, TICKS_PER_SECOND, title, update,
  type Action, type Direction, type Round, type RouteId, type State,
} from '@correio-lunar/engine'
import { copy, promptFor } from './copy'
import { bindInput } from './input'
import { openSave } from './save'
import { createScene } from './scene'
import { createSound } from './sound'
import aurora from './art/stamp-aurora.png'
import mare from './art/stamp-mare.png'
import farol from './art/stamp-farol.png'

const main = document.querySelector('main')!
const canvas = document.querySelector('canvas')!
const byId = (id: string) => document.getElementById(id)!
const keys = [['←', '→'], ['↑', '↓'], ['Z'], ['X'], ['H'], ['Enter']]
const stamps = { aurora, mare, farol }
const sound = createSound()
const save = openSave()
let state = title(save.profile)

function routeLabel(id: RouteId) {
  const index = routeIds.indexOf(id) + 1
  return `${copy[state.profile.language].route} 0${index} / 0${routeIds.length}`
}

function renderMenu() {
  const text = copy[state.profile.language]
  const paused = state.screen === 'paused'
  byId('guide').textContent = text.guide
  byId('menu').textContent = text.menu
  byId('save-warning').hidden = save.persistent
  byId('save-warning').textContent = text.saveWarning
  byId('postcard').hidden = state.screen !== 'title' || !hasAllStamps(state.profile)
  if (state.screen === 'postcard') {
    const collection = routeIds.map(id =>
      `<img src="${stamps[id]}" alt="${text.routes[id].destination}" title="${text.routes[id].destination}">`,
    )
    byId('details').innerHTML = `
      <div id="stamps">${collection.join('')}</div>
      <p class="route">${text.collection}</p>
      <h2>${text.greeting}</h2>
      <p class="goal">${text.message}</p>
      <p class="signature">${text.signature}</p>`
    byId('action').textContent = text.replay
    byId('action').setAttribute('aria-keyshortcuts', 'Z Enter')
    return
  }
  if (state.screen === 'title') {
    byId('postcard').textContent = text.openCard
    const { selected } = state
    const completed = state.profile.completedRoutes.includes(selected)
    const { destination, goal } = text.routes[selected]
    byId('action').textContent = completed ? text.replay : text.play
    byId('action').setAttribute('aria-keyshortcuts', 'Z')
    byId('prev-route').setAttribute('aria-label', text.previous)
    byId('next-route').setAttribute('aria-label', text.next)
    byId('selection').textContent = routeLabel(selected)
    byId('completion').hidden = !completed
    byId('completion').textContent = text.prompts.delivered
    byId('details').innerHTML = `
      <h2>${destination}</h2>
      <p class="goal">${goal}</p>`
    return
  }
  byId('action').textContent = paused ? text.resume : text.back
  byId('action').setAttribute('aria-keyshortcuts', paused ? 'Enter' : 'X Escape')
  if (paused) {
    for (const setting of ['music', 'effects'] as const) {
      byId(setting).textContent = text[setting]
      byId(setting).setAttribute('aria-checked', String(state.profile[setting]))
    }
  }
  const rows = text.controls.map((label, index) => {
    const buttons = keys[index].map(key => `<kbd>${key}</kbd>`).join(' ')
    return `<li><span>${label}</span><span>${buttons}</span></li>`
  })
  byId('details').innerHTML = `
    <h2>${paused ? text.paused : text.guide}</h2>
    <ul>${rows.join('')}</ul>
    <p class="tip">${text.tip}</p>`
}

function renderRound(round: Round, hint: boolean) {
  const text = copy[state.profile.language]
  const { angle, power, phase, nudge } = round
  main.dataset.phase = phase
  main.dataset.nudged = String(Boolean(nudge))
  byId('route').textContent = save.persistent ? routeLabel(round.route) : text.temporary
  byId('destination').textContent = text.routes[round.route].destination
  byId('pause').textContent = text.pause
  byId('angle-label').textContent = text.angle
  byId('power-label').textContent = text.power
  byId('angle').textContent = `${angle}°`
  byId('power').textContent = `${power}/10`
  byId('meter').style.setProperty('--power', `${power * 10}%`)
  byId('prompt').style.setProperty('--stamp', `url("${stamps[round.route]}")`)
  const message = promptFor(round, state.profile.language, hint)
  if (byId('prompt').textContent !== message) byId('prompt').textContent = message
  const last = round.route === routeIds.at(-1)
  byId('launch').textContent = opensPostcard(state) ? text.postcard :
    phase === 'delivered' && last ? text.menu : text.launch[phase]
  byId('retry').textContent = text.retry
  byId('launch').parentElement!.setAttribute('aria-disabled', String(phase === 'flight' && !!nudge))
  for (const [input, label] of Object.entries(text.directions)) {
    document.querySelector(`[data-input="${input}"]`)!.setAttribute('aria-label', label)
  }
}

function render() {
  const text = copy[state.profile.language]
  main.dataset.screen = state.screen
  const id = 'round' in state ? state.round.route : state.selected
  main.dataset.route = id
  document.documentElement.lang = state.profile.language
  document.title = `Correio Lunar | ${text.title}`
  const cover = !('round' in state) && id === 'aurora'
  canvas.setAttribute('aria-label', state.screen === 'postcard' ? text.illustration : cover ? text.image : text.routes[id].scene)
  byId('language').setAttribute('aria-label', text.language)
  if ('round' in state) {
    const hint = byId(state.screen === 'paused' ? 'pause-hint' : 'hint')
    hint.hidden = !canHint(state.round)
    hint.textContent = state.screen === 'paused' ? text.showArc : text.hint
    hint.setAttribute('aria-pressed', String(state.hint))
  }
  if (state.screen === 'play') renderRound(state.round, state.hint)
  else renderMenu()
}

function transition(next: State, refresh = true) {
  if (next === state) return
  if (next.screen !== state.screen) clearInput()
  if (next.profile !== state.profile) save.write(next.profile)
  if (refresh) sound(state, next)
  state = next
  if (refresh) render()
}

function dispatch(action: Action, direction?: Direction) {
  transition(update(state, action, direction))
}

const clearInput = bindInput(() => state, dispatch)
for (const [id, action] of [
  ['language', 'language'], ['music', 'music'], ['effects', 'effects'],
  ['prev-route', 'left'], ['next-route', 'right'], ['hint', 'hint'], ['pause-hint', 'hint'],
] as const) {
  byId(id).onclick = event => {
    // A pointer click shouldn't capture the next Enter shortcut.
    if (event.detail > 0) byId(id).blur()
    dispatch(action)
  }
}
byId('guide').onclick = () => dispatch('guide')
byId('postcard').onclick = () => dispatch('postcard')
byId('menu').onclick = () => dispatch('back')
byId('pause').onclick = () => dispatch('pause')
byId('action').onclick = () => {
  dispatch(state.screen === 'guide' ? 'back' : state.screen === 'paused' ? 'pause' : 'launch')
}

async function start() {
  const draw = await createScene(canvas)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const interval = 1000 / TICKS_PER_SECOND
  let previous = performance.now()
  let elapsed = 0
  let frame = 0
  let lastDrawn: State | undefined
  let lastFrame = -1
  function animate(time: number) {
    // Keep a slow frame bounded and never advance a paused shot.
    if (state.screen !== 'paused') elapsed += Math.min(100, time - previous)
    previous = time
    while (elapsed >= interval) {
      elapsed -= interval
      frame++
      const next = step(state)
      // Between launch and landing only the canvas needs updating.
      transition(next, next.screen === 'play' && next.round.phase !== 'flight')
    }
    const animationFrame = reduced.matches ? 0 : frame
    if (state !== lastDrawn || animationFrame !== lastFrame) {
      draw(state, animationFrame)
      lastDrawn = state
      lastFrame = animationFrame
    }
    requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
}

render()
void start()
