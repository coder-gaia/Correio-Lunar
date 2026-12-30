import '@fontsource-variable/space-grotesk'
import '@fontsource/space-mono/latin-700.css'
import './style.css'
import {
  initialState, step, TICKS_PER_SECOND, update,
  type Action, type Direction, type Round, type State,
} from '@correio-lunar/engine'
import { copy, promptFor } from './copy'
import { bindInput } from './input'
import { openSave } from './save'
import { createScene } from './scene'

const main = document.querySelector('main')!
const canvas = document.querySelector('canvas')!
const byId = (id: string) => document.getElementById(id)!
const keys = [['←', '→'], ['↑', '↓'], ['Z'], ['X'], ['Enter']]
const save = openSave()
let state: State = { ...initialState, profile: save.profile }

function renderMenu() {
  const text = copy[state.profile.language]
  const title = state.screen === 'title'
  const paused = state.screen === 'paused'
  const completed = state.profile.completedRoutes.includes('aurora')
  const play = completed ? text.launch.delivered : text.play
  byId('action').textContent = title ? play : paused ? text.resume : text.back
  byId('action').setAttribute('aria-keyshortcuts', title ? 'Z' : paused ? 'Enter' : 'X Escape')
  byId('guide').textContent = text.guide
  byId('menu').textContent = text.menu
  byId('save-warning').hidden = save.persistent
  byId('save-warning').textContent = text.saveWarning
  if (title) {
    const stamp = completed ? `<span id="completion">${text.prompts.delivered}</span>` : ''
    byId('details').innerHTML = `
      <p class="route">${text.route}${stamp}</p>
      <h2>${text.destination}</h2>
      <p class="goal">${text.goal}</p>`
    return
  }
  if (paused) {
    for (const setting of ['music', 'effects'] as const) {
      byId(setting).textContent = text[setting]
      byId(setting).setAttribute('aria-checked', String(state.profile[setting]))
    }
    byId('sound-note').textContent = text.soundNote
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

function renderRound(round: Round) {
  const text = copy[state.profile.language]
  const { angle, power, phase, nudge } = round
  main.dataset.phase = phase
  main.dataset.nudged = String(Boolean(nudge))
  byId('route').textContent = save.persistent ? text.route : text.temporary
  byId('destination').textContent = text.destination
  byId('pause').textContent = text.pause
  byId('angle-label').textContent = text.angle
  byId('power-label').textContent = text.power
  byId('angle').textContent = `${angle}°`
  byId('power').textContent = `${power}/10`
  byId('meter').style.setProperty('--power', `${power * 10}%`)
  const message = text.prompts[promptFor(round)]
  if (byId('prompt').textContent !== message) byId('prompt').textContent = message
  byId('launch').textContent = text.launch[phase]
  byId('retry').textContent = text.retry
  byId('launch').parentElement!.setAttribute('aria-disabled', String(phase === 'flight' && !!nudge))
  for (const [input, label] of Object.entries(text.directions)) {
    document.querySelector(`[data-input="${input}"]`)!.setAttribute('aria-label', label)
  }
}

function render() {
  const text = copy[state.profile.language]
  main.dataset.screen = state.screen
  document.documentElement.lang = state.profile.language
  document.title = `Correio Lunar | ${text.title}`
  canvas.setAttribute('aria-label', 'round' in state ? text.scene : text.image)
  byId('language').setAttribute('aria-label', text.language)
  if (state.screen === 'play') renderRound(state.round)
  else renderMenu()
}

function transition(next: State, refresh = true) {
  if (next === state) return
  if (next.screen !== state.screen) clearInput()
  if (next.profile !== state.profile) save.write(next.profile)
  state = next
  if (refresh) render()
}

function dispatch(action: Action, direction?: Direction) {
  transition(update(state, action, direction))
}

const clearInput = bindInput(() => state, dispatch)
for (const setting of ['language', 'music', 'effects'] as const) {
  byId(setting).onclick = event => {
    // A pointer click shouldn't capture the next Enter shortcut.
    if (event.detail > 0) byId(setting).blur()
    dispatch(setting)
  }
}
byId('guide').onclick = () => dispatch('guide')
byId('menu').onclick = () => dispatch('back')
byId('pause').onclick = () => dispatch('pause')
byId('action').onclick = () => {
  dispatch(state.screen === 'title' ? 'launch' : state.screen === 'paused' ? 'pause' : 'back')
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
      // While the parcel moves, only the canvas changes.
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
