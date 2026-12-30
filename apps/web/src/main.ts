import '@fontsource-variable/space-grotesk'
import '@fontsource/space-mono/latin-700.css'
import './style.css'
import {
  initialState, step, TICKS_PER_SECOND, update,
  type Action, type Direction, type Round, type State,
} from '@correio-lunar/engine'
import { copy, promptFor } from './copy'
import { bindInput } from './input'
import { createScene } from './scene'

const main = document.querySelector('main')!
const canvas = document.querySelector('canvas')!
const byId = (id: string) => document.getElementById(id)!
const keys = [['←', '→'], ['↑', '↓'], ['Z'], ['X'], ['Enter']]
let state: State = initialState

function renderMenu() {
  const text = copy[state.language]
  const title = state.screen === 'title'
  const paused = state.screen === 'paused'
  byId('action').textContent = title ? text.play : paused ? text.resume : text.back
  byId('action').setAttribute('aria-keyshortcuts', title ? 'Z' : paused ? 'Enter' : 'X Escape')
  byId('guide').textContent = text.guide
  byId('menu').textContent = text.menu
  if (title) {
    byId('details').innerHTML = `
      <p class="route">${text.route}</p>
      <h2>${text.destination}</h2>
      <p class="goal">${text.goal}</p>`
    return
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
  const text = copy[state.language]
  const { angle, power, phase, nudge } = round
  main.dataset.phase = phase
  main.dataset.nudged = String(Boolean(nudge))
  byId('route').textContent = text.route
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
  const text = copy[state.language]
  main.dataset.screen = state.screen
  document.documentElement.lang = state.language
  document.title = `Correio Lunar | ${text.title}`
  canvas.setAttribute('aria-label', 'round' in state ? text.scene : text.image)
  byId('language').setAttribute('aria-label', text.language)
  if (state.screen === 'play') renderRound(state.round)
  else renderMenu()
}

function dispatch(action: Action, direction?: Direction) {
  const next = update(state, action, direction)
  if (next === state) return
  if (next.screen !== state.screen) clearInput()
  state = next
  render()
}

const clearInput = bindInput(() => state, dispatch)
byId('language').onclick = event => {
  // A pointer click shouldn't capture the next Enter shortcut.
  if (event.detail > 0) byId('language').blur()
  dispatch('language')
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
      const previousState = state
      state = step(state)
      if (previousState !== state && state.screen === 'play' && state.round.phase !== 'flight') {
        renderRound(state.round)
      }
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
