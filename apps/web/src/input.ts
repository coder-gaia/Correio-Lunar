import type { Action, Direction, Input, State } from '@correio-lunar/engine'

const bindings: Record<string, Input> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  KeyZ: 'launch', KeyX: 'retry',
}

export function bindInput(current: () => State, send: (action: Action, direction?: Direction) => void) {
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-input]')
  // Each finger and physical key owns its press until release or cancellation.
  const held = new Map<string, Input>()

  function paint() {
    const active = new Set(held.values())
    for (const button of buttons) {
      button.classList.toggle('held', active.has(button.dataset.input as Input))
    }
  }

  function press(id: string, input: Input) {
    const duplicate = [...held.values()].includes(input)
    held.set(id, input)
    if (duplicate) return
    paint()
    let direction: Direction | undefined
    for (const key of held.values()) {
      if (key !== 'launch' && key !== 'retry') direction = key
    }
    const { screen } = current()
    if ((screen === 'guide' || screen === 'postcard') && input === 'retry') send('back')
    else send(input, direction)
  }

  function release(id: string) {
    if (held.delete(id)) paint()
  }

  function clear() {
    held.clear()
    paint()
  }

  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey) return
    const { code } = event
    // Leave native button activation available to Tab users.
    if (code === 'Enter' && event.target instanceof HTMLButtonElement) {
      if (event.repeat) event.preventDefault()
      return
    }
    if (!(code in bindings) && !['KeyL', 'KeyH', 'Escape', 'Enter'].includes(code)) return
    event.preventDefault()
    if (event.repeat) return
    if (code === 'KeyL') send('language')
    else if (code === 'KeyH') send('hint')
    else if (code in bindings) press(code, bindings[code])
    else if ((current().screen === 'title' || current().screen === 'postcard') && code === 'Enter') send('launch')
    else if (current().screen === 'guide' || current().screen === 'postcard') send('back')
    else send('pause')
  })
  window.addEventListener('keyup', event => release(event.code))

  // A fast swipe on the pad can suppress the next tap, even with touch-action: none.
  // Pointer events already handle these buttons. Keep native touch gestures elsewhere.
  document.querySelector('.controls')!.addEventListener('touchstart', event => {
    if (event.cancelable) event.preventDefault()
  }, { passive: false })

  for (const button of buttons) {
    const input = button.dataset.input as Input
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return
      event.preventDefault()
      button.setPointerCapture(event.pointerId)
      press(String(event.pointerId), input)
    })
    button.addEventListener('lostpointercapture', event => release(String(event.pointerId)))
    button.addEventListener('contextmenu', event => event.preventDefault())
    button.addEventListener('click', event => {
      // Pointer input already fired on press. A keyboard or assistive click has no pointer.
      if (event.detail !== 0) return
      press('click', input)
      release('click')
    })
  }

  function suspend() {
    clear()
    if (current().screen === 'play') send('pause')
  }
  window.addEventListener('blur', suspend)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend()
  })
  return clear
}
