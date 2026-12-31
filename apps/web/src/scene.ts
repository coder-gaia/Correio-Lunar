import {
  canHint, letterY, nudgeCue, openingArc, routeIds, routes,
  type Point, type Round, type RouteId, type State,
} from '@correio-lunar/engine'
import titleUrl from './art/title.png'
import letterUrl from './art/letter.png'
import auroraUrl from './art/aurora.png'
import mareUrl from './art/mare.png'
import farolUrl from './art/farol.png'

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
  const [title, letter, aurora, mare, farol] = await Promise.all(
    [titleUrl, letterUrl, auroraUrl, mareUrl, farolUrl].map(load),
  )
  const backgrounds = { aurora, mare, farol }
  const arcs = new Map(routeIds.map(id => {
    const { underpass } = routes[id]
    const points = openingArc(id)
    return [id, underpass ? points.concat(openingArc(id, underpass)) : points]
  }))
  ctx.imageSmoothingEnabled = false

  function rect(color: string, x: number, y: number, w = 1, h = 1) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }

  function flag(id: RouteId, frame: number) {
    const { pad } = routes[id]
    const pole = pad.right - (id === 'farol' ? 9 : 4)
    rect(ink, pole - 1, pad.y - 23, 3, 23)
    rect(paper, pole, pad.y - 23, 1, 23)
    const beacon = frame % 60 < 38 ? paper : amber
    rect(beacon, pole - 1, pad.y - 25, 3, 3)
    for (let i = 0; i < (id === 'farol' ? 10 : 13); i++) {
      const y = pad.y - 21 + Math.round(Math.sin(i * 0.5 - frame / 9))
      rect(red, pole + 1 + i, y, 1, 9)
      rect(paper, pole + 1 + i, y + 3, 1, 3)
    }
    const y = pad.y - 14 + Math.round(Math.sin(frame / 10))
    const target = Math.round((pad.left + pole) / 2)
    for (let i = 0; i < 4; i++) {
      rect(beacon, target - i, y - i, 1, 2)
      rect(beacon, target + i, y - i, 1, 2)
    }
  }

  function gravityField(frame: number, parcel?: Point) {
    const { x, y, fieldRadius, radius } = routes.mare.moon!
    const active = parcel && (parcel.x - x) ** 2 + (parcel.y - y) ** 2 < fieldRadius ** 2
    for (let i = 0; i < 80; i++) {
      const angle = i * Math.PI / 40
      const dx = Math.cos(angle)
      const dy = Math.sin(angle)
      rect(active ? aqua : '#538092', x + fieldRadius * dx, y + fieldRadius * dy)
      if (i % 8 === 0) {
        const distance = fieldRadius - 3 - ((frame + i * 3) % 80) / 80 * (fieldRadius - radius - 6)
        rect(active ? '#599ba9' : '#35586c', x + (distance + 1) * dx, y + (distance + 1) * dy)
        rect(active ? aqua : '#639fa8', x + distance * dx, y + distance * dy)
      }
    }
  }

  function landscape(id: RouteId, frame: number, parcel?: Point) {
    ctx.drawImage(backgrounds[id], 0, 0)
    if (id === 'farol') {
      // Project the rotating lamp onto the sky, behind the parcel and flag.
      const sweep = Math.cos(frame / 40)
      for (let i = 0; i < 56; i++) {
        ctx.globalAlpha = 0.36 - Math.floor(i / 8) * 0.05
        const radius = 1 + Math.floor(i / 5)
        rect(paper, 147 - i, 43 - i * (0.25 + sweep * 0.35) - radius, 1, radius * 2)
      }
      ctx.globalAlpha = 1
      if (sweep < -0.9) sparkle({ x: 151, y: 43 }, 3, paper)
    }
    if (id === 'mare') {
      gravityField(frame, parcel)
      if (frame % 96 < 24) sparkle({ x: 52, y: 104 }, 2, amber)
    }
    flag(id, frame)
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
    const { launcher } = routes[round.route]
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

  function route(round: Round, frame: number, hint: boolean) {
    const { phase, parcel, trace, nudge } = round
    landscape(round.route, frame, phase === 'flight' ? parcel : undefined)
    for (const { x, y } of trace) {
      rect(ink, x - 1, y - 1, 3, 3)
      rect(phase === 'flight' ? paper : '#9ebdc1', x, y)
    }
    if (hint && canHint(round)) {
      for (const { x, y } of arcs.get(round.route)!) {
        rect(ink, x - 1, y - 1, 4, 4)
        rect(aqua, x, y, 2, 2)
      }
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
    if (hint && nudgeCue(round) === 'now') {
      const { x, y } = parcel
      rect(ink, x - 2, y - 12, 5, 7)
      for (let i = 0; i <= 4; i++) {
        rect(ink, x - i - 1, y - 15 + i, 2 * i + 3, 3)
      }
      rect(aqua, x - 1, y - 13, 3, 7)
      for (let i = 0; i <= 4; i++) rect(aqua, x - i, y - 14 + i, 2 * i + 1, 1)
    }
    envelope(parcel)
  }

  return (state: State, frame: number) => {
    if ('round' in state) {
      route(state.round, frame, state.hint)
    } else if (state.selected === 'aurora') {
      ctx.drawImage(title, 0, 0)
      ctx.drawImage(letter, 63, letterY(frame))
    } else {
      landscape(state.selected, frame)
      const { x, y } = routes[state.selected].launcher
      envelope({ x, y: y + Math.round(Math.sin(frame / 12)) })
    }
  }
}
