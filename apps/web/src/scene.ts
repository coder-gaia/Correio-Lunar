import { launcher, letterY, pad, type Point, type Round, type State } from '@correio-lunar/engine'
import titleUrl from './art/title.png'
import letterUrl from './art/letter.png'
import auroraUrl from './art/aurora.png'

const ink = '#101c31'
const paper = '#fff0c9'
const amber = '#ffba60'
const red = '#e44a30'
const aqua = '#80e2dc'

async function load(url: string) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

export async function createScene(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const [title, letter, aurora] = await Promise.all([titleUrl, letterUrl, auroraUrl].map(load))
  ctx.imageSmoothingEnabled = false

  function rect(color: string, x: number, y: number, w = 1, h = 1) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }

  function flag(frame: number) {
    const pole = pad.right - 4
    rect(ink, pole - 1, pad.y - 23, 3, 23)
    rect(paper, pole, pad.y - 23, 1, 23)
    const beacon = frame % 60 < 38 ? paper : amber
    rect(beacon, pole - 1, pad.y - 25, 3, 3)
    for (let i = 0; i < 13; i++) {
      const y = pad.y - 21 + Math.round(Math.sin(i * 0.5 - frame / 9))
      rect(red, pole + 1 + i, y, 1, 9)
      rect(paper, pole + 1 + i, y + 3, 1, 3)
    }
    const y = pad.y - 14 + Math.round(Math.sin(frame / 10))
    for (let i = 0; i < 4; i++) {
      rect(beacon, pad.left + 15 - i, y - i, 1, 2)
      rect(beacon, pad.left + 15 + i, y - i, 1, 2)
    }
  }

  function envelope({ x, y }: Point) {
    rect(ink, x - 5, y - 4, 11, 8)
    rect(paper, x - 4, y - 3, 9, 6)
    rect(amber, x - 4, y + 2, 9)
    for (let i = 0; i < 4; i++) {
      rect(ink, x - 4 + i, y - 3 + i)
      rect(ink, x + 4 - i, y - 3 + i)
    }
    rect(red, x - 1, y, 3, 2)
  }

  function aim(round: Round, frame: number) {
    const angle = round.angle * Math.PI / 180
    const length = 13 + round.power
    for (let i = 6; i <= length; i++) {
      const x = launcher.x + i * Math.cos(angle)
      const y = launcher.y - i * Math.sin(angle)
      if (i === length) {
        rect(amber, x - 1, y - 1, 3, 3)
        rect(paper, x, y)
      } else if (i % 4 !== 0) rect(amber, x, y)
    }
    envelope({ x: launcher.x, y: launcher.y + Math.round(Math.sin(frame / 12)) })
  }

  function sparkle({ x, y }: Point, radius: number, color: string) {
    for (const offset of [-radius, radius]) {
      rect(color, x + offset, y - 1, 1, 3)
      rect(color, x - 1, y + offset, 3, 1)
    }
  }

  function route(round: Round, frame: number) {
    ctx.drawImage(aurora, 0, 0)
    flag(frame)
    const { phase, parcel, trace, nudge } = round
    for (const { x, y } of trace) {
      rect(ink, x - 1, y - 1, 3, 3)
      rect(phase === 'flight' ? paper : '#9ebdc1', x, y)
    }
    if (phase === 'aim') {
      aim(round, frame)
      return
    }
    if (nudge) sparkle(nudge, 2, aqua)
    if (phase === 'miss') {
      const x = Math.max(3, Math.min(156, parcel.x))
      const y = Math.max(3, Math.min(140, parcel.y))
      rect(ink, x - 3, y - 3, 7, 7)
      for (let i = -2; i <= 2; i++) {
        rect('#ff7857', x + i, y + i)
        rect('#ff7857', x - i, y + i)
      }
      return
    }
    if (phase === 'delivered') sparkle(parcel, 7 + Math.floor(frame / 8) % 5, amber)
    envelope(parcel)
  }

  return (state: State, frame: number) => {
    if ('round' in state) {
      route(state.round, frame)
    } else {
      ctx.drawImage(title, 0, 0)
      ctx.drawImage(letter, 63, letterY(frame))
    }
  }
}
