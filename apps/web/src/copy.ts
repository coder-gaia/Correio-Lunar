import { pad, type Round } from '@correio-lunar/engine'

export const copy = {
  'pt-BR': {
    title: 'Entregas entre luas',
    image: 'Uma carta flutua entre a agência postal e uma lua.',
    scene: 'A agência está à esquerda. A plataforma de entrega fica na lua à direita, sob a bandeira.',
    language: 'Switch to English',
    route: 'Rota 01 / 03',
    destination: 'Agência Aurora',
    goal: 'Mire na bandeira e lance a encomenda. Em pleno voo, você pode ajustar a trajetória uma única vez.',
    play: 'Jogar',
    guide: 'Como jogar',
    back: 'Voltar',
    pause: 'Pausar',
    paused: 'Jogo pausado',
    resume: 'Continuar',
    menu: 'Início',
    music: 'Música',
    effects: 'Efeitos',
    soundNote: 'O áudio chega em breve.',
    temporary: 'Só nesta sessão',
    saveWarning: 'Não foi possível salvar. O progresso desta sessão será perdido ao recarregar.',
    controls: ['Mudar o ângulo', 'Regular a força', 'Lançar', 'Tentar de novo', 'Pausar'],
    tip: 'No ar, toque em <kbd>Z</kbd> para subir ou segure uma seta e toque em <kbd>Z</kbd> para desviar.',
    angle: 'Ângulo',
    power: 'Força',
    directions: { left: 'Esquerda', right: 'Direita', up: 'Cima', down: 'Baixo' },
    prompts: {
      aim: 'Mire e lance', flight: 'Ajuste uma vez', nudged: 'Ajuste usado',
      short: 'Faltou força', far: 'Passou do alvo', escape: 'Fora de órbita',
      timeout: 'Tempo esgotado', delivered: 'Entregue',
    },
    launch: { aim: 'Lançar', flight: 'Ajustar', miss: 'Relançar', delivered: 'Rejogar' },
    retry: 'Reiniciar',
  },
  en: {
    title: 'Deliveries between moons',
    image: 'An envelope floats between a post office and a moon.',
    scene: 'The post office is on the left. The landing pad is on the right moon, under the flag.',
    language: 'Mudar para português',
    route: 'Route 01 / 03',
    destination: 'Aurora Station',
    goal: 'Aim at the flag and launch the parcel. You get one chance to adjust its path in flight.',
    play: 'Play',
    guide: 'How to play',
    back: 'Back',
    pause: 'Pause',
    paused: 'Paused',
    resume: 'Resume',
    menu: 'Home',
    music: 'Music',
    effects: 'Effects',
    soundNote: 'Audio is coming soon.',
    temporary: 'Session only',
    saveWarning: 'Saving is unavailable. Progress from this session will be lost on reload.',
    controls: ['Adjust angle', 'Set power', 'Launch', 'Retry', 'Pause'],
    tip: 'In flight, tap <kbd>Z</kbd> to go up, or hold an arrow key and tap <kbd>Z</kbd> to steer.',
    angle: 'Angle',
    power: 'Power',
    directions: { left: 'Left', right: 'Right', up: 'Up', down: 'Down' },
    prompts: {
      aim: 'Aim and launch', flight: 'Nudge once', nudged: 'Nudge used',
      short: 'Too short', far: 'Too far', escape: 'Out of orbit',
      timeout: 'Time up', delivered: 'Delivered',
    },
    launch: { aim: 'Launch', flight: 'Nudge', miss: 'Relaunch', delivered: 'Replay' },
    retry: 'Retry',
  },
}

export function promptFor(round: Round) {
  if (round.phase === 'flight' && round.nudge) return 'nudged'
  if (round.phase !== 'miss') return round.phase
  if (round.miss === 'escape' || round.miss === 'timeout') return round.miss
  return round.parcel.x < pad.left ? 'short' : 'far'
}
