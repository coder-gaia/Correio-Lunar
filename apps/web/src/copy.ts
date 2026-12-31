import { routes, type Round } from '@correio-lunar/engine'

export const copy = {
  'pt-BR': {
    title: 'Entregas entre luas',
    image: 'Uma carta flutua entre a agência postal e uma lua.',
    language: 'Switch to English',
    route: 'Rota',
    previous: 'Rota anterior',
    next: 'Próxima rota',
    routes: {
      aurora: {
        destination: 'Agência Aurora',
        goal: 'Mire na bandeira e lance a encomenda. Em pleno voo, você pode ajustar a trajetória uma única vez.',
        scene: 'A agência está à esquerda. A plataforma de entrega fica na lua à direita, sob a bandeira.',
      },
      mare: {
        destination: 'Curva de Maré',
        goal: 'Uma lua corta o caminho até o cais. Passe por cima dela e deixe a gravidade trazer a carta de volta.',
        scene: 'Uma lua cheia de crateras separa a balsa à esquerda da bandeira à direita.',
      },
      farol: {
        destination: 'Farol da Sombra',
        goal: 'Use o ajuste para passar pelo pico e alcançar a bandeira. A luz do farol não interfere no voo.',
        scene: 'Um pico alto protege a plataforma à direita. O facho do farol não interfere no voo.',
      },
    },
    play: 'Jogar',
    guide: 'Como jogar',
    back: 'Voltar',
    pause: 'Pausar',
    paused: 'Jogo pausado',
    resume: 'Continuar',
    menu: 'Início',
    hint: 'Dica',
    showArc: 'Mostrar o início da trajetória',
    music: 'Música',
    effects: 'Efeitos',
    soundNote: 'O áudio chega em breve.',
    temporary: 'Só nesta sessão',
    saveWarning: 'Não foi possível salvar. O progresso desta sessão será perdido ao recarregar.',
    controls: ['Mudar o ângulo', 'Regular a força', 'Lançar', 'Tentar de novo', 'Ver dica na mira', 'Pausar'],
    tip: 'No ar, toque em <kbd>Z</kbd> para subir ou segure uma seta e toque em <kbd>Z</kbd> para desviar.',
    angle: 'Ângulo',
    power: 'Força',
    directions: { left: 'Esquerda', right: 'Direita', up: 'Cima', down: 'Baixo' },
    prompts: {
      aim: 'Mire e lance', flight: 'Ajuste uma vez', nudged: 'Ajuste usado',
      short: 'Faltou força', far: 'Passou do alvo', escape: 'Fora de órbita',
      timeout: 'Tempo esgotado', moon: 'Contorne a lua', peak: 'Passe pelo pico',
      low: 'Faltou altura', delivered: 'Entregue',
    },
    launch: { aim: 'Lançar', flight: 'Ajustar', miss: 'Relançar', delivered: 'Avançar' },
    replay: 'Rejogar',
    retry: 'Reiniciar',
  },
  en: {
    title: 'Deliveries between moons',
    image: 'An envelope floats between a post office and a moon.',
    language: 'Mudar para português',
    route: 'Route',
    previous: 'Previous route',
    next: 'Next route',
    routes: {
      aurora: {
        destination: 'Aurora Station',
        goal: 'Aim at the flag and launch the parcel. You get one chance to adjust its path in flight.',
        scene: 'The post office is on the left. The landing pad is on the right moon, under the flag.',
      },
      mare: {
        destination: 'Tidal Bend',
        goal: 'A moon blocks the way to the dock. Skim over its rim and let gravity bring the letter back down.',
        scene: 'A cratered moon separates the ferry on the left from the flag on the right.',
      },
      farol: {
        destination: 'Shadow Beacon',
        goal: 'Use your nudge to clear the peak and reach the flag. The lighthouse beam is harmless.',
        scene: 'A tall peak shields the pad on the right. The lighthouse beam has no effect on the flight.',
      },
    },
    play: 'Play',
    guide: 'How to play',
    back: 'Back',
    pause: 'Pause',
    paused: 'Paused',
    resume: 'Resume',
    menu: 'Home',
    hint: 'Hint',
    showArc: 'Show the start of the arc',
    music: 'Music',
    effects: 'Effects',
    soundNote: 'Audio is coming soon.',
    temporary: 'Session only',
    saveWarning: 'Saving is unavailable. Progress from this session will be lost on reload.',
    controls: ['Adjust angle', 'Set power', 'Launch', 'Retry', 'Hint while aiming', 'Pause'],
    tip: 'In flight, tap <kbd>Z</kbd> to go up, or hold an arrow key and tap <kbd>Z</kbd> to steer.',
    angle: 'Angle',
    power: 'Power',
    directions: { left: 'Left', right: 'Right', up: 'Up', down: 'Down' },
    prompts: {
      aim: 'Aim and launch', flight: 'Nudge once', nudged: 'Nudge used',
      short: 'Too short', far: 'Too far', escape: 'Out of orbit',
      timeout: 'Time up', moon: 'Clear the moon', peak: 'Clear the peak',
      low: 'Too low', delivered: 'Delivered',
    },
    launch: { aim: 'Launch', flight: 'Nudge', miss: 'Relaunch', delivered: 'Next' },
    replay: 'Replay',
    retry: 'Retry',
  },
}

export function promptFor(round: Round) {
  if (round.phase === 'aim') {
    if (round.route === 'mare') return 'moon'
    if (round.route === 'farol') return 'peak'
  }
  if (round.phase === 'flight' && round.nudge) return 'nudged'
  if (round.phase !== 'miss') return round.phase
  if (round.miss === 'escape' || round.miss === 'timeout') return round.miss
  if (round.miss === 'moon') return 'low'
  if (round.parcel.x >= routes[round.route].pad.left) return 'far'
  return round.route === 'farol' ? 'low' : 'short'
}
