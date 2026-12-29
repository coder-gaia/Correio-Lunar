import { letterY, TICKS_PER_SECOND } from '@correio-lunar/engine'
import titleUrl from './art/title.png'
import letterUrl from './art/letter.png'

export async function startTitle(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!
  const background = new Image()
  const letter = new Image()
  background.src = titleUrl
  letter.src = letterUrl
  await Promise.all([background.decode(), letter.decode()])

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  let previousY = -1
  function draw(time: number) {
    const tick = reducedMotion.matches ? 0 : Math.floor(time * TICKS_PER_SECOND / 1000)
    const y = letterY(tick)
    if (y !== previousY) {
      context.drawImage(background, 0, 0)
      context.drawImage(letter, 63, y)
      previousY = y
    }
    if (!reducedMotion.matches) frame = requestAnimationFrame(draw)
  }

  reducedMotion.addEventListener('change', () => {
    cancelAnimationFrame(frame)
    draw(performance.now())
  })
  draw(performance.now())
}
