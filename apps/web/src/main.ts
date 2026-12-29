import '@fontsource-variable/space-grotesk'
import '@fontsource/space-mono/latin-700.css'
import './style.css'
import { initialState, update, type Action } from '@correio-lunar/engine'
import { startTitle } from './title'

const copy = {
  'pt-BR': {
    image: 'Uma carta flutua entre a agência postal e uma lua.',
    language: 'Switch to English',
    route: 'Rota 01 / 03',
    destination: 'Agência Aurora',
    goal: 'Mire na bandeira e lance a encomenda. Em pleno voo, você pode ajustar a trajetória uma única vez.',
    status: 'Primeira entrega em desenvolvimento',
    guide: 'Como jogar',
    back: 'Voltar',
    controls: ['Mudar o ângulo', 'Regular a força', 'Lançar', 'Tentar de novo', 'Pausar e ver dica'],
    tip: 'No ar, toque em <kbd>Z</kbd> para subir ou segure uma seta e toque em <kbd>Z</kbd> para desviar.',
  },
  en: {
    image: 'An envelope floats between a post office and a moon.',
    language: 'Mudar para português',
    route: 'Route 01 / 03',
    destination: 'Aurora Station',
    goal: 'Aim at the flag and launch the parcel. You get one chance to adjust its path in flight.',
    status: 'First delivery in development',
    guide: 'How to play',
    back: 'Back',
    controls: ['Adjust angle', 'Set power', 'Launch', 'Retry', 'Pause and see hint'],
    tip: 'In flight, tap <kbd>Z</kbd> to go up, or hold an arrow key and tap <kbd>Z</kbd> to steer.',
  },
}

const keys = [['←', '→'], ['↑', '↓'], ['Z'], ['X'], ['Enter']]
const main = document.querySelector('main')!
const canvas = document.querySelector('canvas')!
const details = document.querySelector('#details')!
const language = document.querySelector<HTMLButtonElement>('#language')!
const action = document.querySelector<HTMLButtonElement>('#action')!
let state = initialState

function render() {
  const text = copy[state.language]
  const guide = state.screen === 'guide'
  main.dataset.screen = state.screen
  document.documentElement.lang = state.language
  document.title = state.language === 'pt-BR'
    ? 'Correio Lunar | Entregas entre luas'
    : 'Correio Lunar | Deliveries between moons'
  canvas.setAttribute('aria-label', text.image)
  language.setAttribute('aria-label', text.language)
  action.textContent = guide ? text.back : text.guide
  action.setAttribute('aria-keyshortcuts', guide ? 'X Escape' : 'Z')

  if (guide) {
    const rows = text.controls.map((label, index) => {
      const buttons = keys[index].map(key => `<kbd>${key}</kbd>`).join(' ')
      return `<li><span>${label}</span><span>${buttons}</span></li>`
    })
    details.innerHTML = `
      <h2>${text.guide}</h2>
      <ul>${rows.join('')}</ul>
      <p class="tip">${text.tip}</p>`
  } else {
    details.innerHTML = `
      <p class="route">${text.route}</p>
      <h2>${text.destination}</h2>
      <p class="goal">${text.goal}</p>
      <p class="status">${text.status}</p>`
  }
}

function dispatch(input: Action) {
  const next = update(state, input)
  if (next === state) return
  state = next
  render()
}

action.addEventListener('click', () => dispatch(state.screen === 'title' ? 'guide' : 'back'))
language.addEventListener('click', () => dispatch('language'))
window.addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
  switch (event.code) {
    case 'KeyL': dispatch('language'); break
    case 'KeyZ': dispatch('guide'); break
    case 'KeyX':
    case 'Escape': dispatch('back'); break
  }
})

render()
void startTitle(canvas)
