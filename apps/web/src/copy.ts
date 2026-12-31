import { canHint, routes, type Language, type Round } from '@correio-lunar/engine'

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
        goal: 'Dentro do círculo, a lua puxa a carta. Lance com força por cima ou de leve por baixo.',
        scene: 'A gravidade da lua curva o voo por cima ou por baixo dela. O cais fica à direita.',
      },
      farol: {
        destination: 'Farol da Sombra',
        goal: 'Lance bem alto e use seu único ajuste para passar pelo pico. A luz do farol é só parte da paisagem.',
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
    showArc: 'Mostrar dica da rota',
    or: 'ou',
    pull: 'Deixe a lua puxar',
    postcard: 'Postal',
    openCard: 'Ver cartão-postal',
    collection: '3 de 3 entregas',
    greeting: 'Saudações da Lua!',
    message: 'O farol piscou três vezes. Uma para cada carta que você entregou. Obrigado por voar com a gente!',
    signature: 'Equipe da Agência Aurora',
    illustration: 'Um carteiro lunar acena sob um céu estrelado.',
    music: 'Música',
    effects: 'Efeitos',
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
      timeout: 'Tempo esgotado', moon: 'Por cima ou por baixo', peak: 'Passe pelo pico', impact: 'Bateu na lua',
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
        goal: 'Inside the circle, the moon pulls on the letter. Launch hard over the top or gently underneath.',
        scene: 'The moon bends the flight above or below it. The dock is on the right.',
      },
      farol: {
        destination: 'Shadow Beacon',
        goal: 'Launch high and use your one nudge to clear the peak. The lighthouse beam is part of the scenery.',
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
    showArc: 'Show route hint',
    or: 'or',
    pull: 'Let the moon pull',
    postcard: 'Postcard',
    openCard: 'View postcard',
    collection: '3 of 3 delivered',
    greeting: 'Greetings from the Moon!',
    message: 'The lighthouse flashed three times, once for each letter you delivered. Thanks for flying with us!',
    signature: 'The Aurora Station crew',
    illustration: 'A lunar courier waves beneath the stars.',
    music: 'Music',
    effects: 'Effects',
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
      timeout: 'Time up', moon: 'Over or under', peak: 'Clear the peak', impact: 'Moon collision',
      low: 'Too low', delivered: 'Delivered',
    },
    launch: { aim: 'Launch', flight: 'Nudge', miss: 'Relaunch', delivered: 'Next' },
    replay: 'Replay',
    retry: 'Retry',
  },
}

export function promptFor(round: Round, language: Language, hint: boolean) {
  const text = copy[language]
  const { winner, underpass } = routes[round.route]
  if (hint && canHint(round) && underpass) {
    return `${winner.angle}° ${winner.power}/10 ${text.or} ${underpass.angle}° ${underpass.power}/10`
  }
  if (round.route === 'mare' && round.phase === 'flight' && !round.nudge) return text.pull
  return text.prompts[promptKey(round)]
}

function promptKey(round: Round) {
  if (round.phase === 'aim') {
    if (round.route === 'mare') return 'moon'
    if (round.route === 'farol') return 'peak'
  }
  if (round.phase === 'flight' && round.nudge) return 'nudged'
  if (round.phase !== 'miss') return round.phase
  if (round.miss === 'escape' || round.miss === 'timeout') return round.miss
  if (round.miss === 'moon') return 'impact'
  if (round.parcel.x >= routes[round.route].pad.left) return 'far'
  return round.route === 'farol' ? 'low' : 'short'
}
