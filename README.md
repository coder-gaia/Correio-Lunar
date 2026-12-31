**Português (Brasil)** · [English](README.en.md)

# Correio Lunar

Um jogo de entregas entre luas, direto no navegador. Mire na bandeira, escolha a força do lançamento e use um único ajuste em pleno voo para acertar a entrega.

**As três rotas já estão jogáveis.** Aprenda a lançar na Agência Aurora, contorne a lua da Curva de Maré e use o ajuste para passar pelo pico do Farol da Sombra. O feixe de luz é só parte da paisagem.

## Rodar no Windows

Instale o [Node.js](https://nodejs.org/) 24 ou superior e execute os comandos na raiz do monorepo pelo PowerShell.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço local indicado pelo Vite. Escolha **Jogar** ou pressione **Z** para começar. O guia **Como jogar** também fica disponível na pausa.

## Controles

Use o teclado ou toque nos botões da tela.

| Tecla | Ação |
| --- | --- |
| ← / → | Escolher a rota na tela inicial. Na mira, elevar ou baixar o ângulo. |
| ↑ / ↓ | Aumentar ou diminuir a força |
| Z | Lançar. Solte e aperte de novo no ar para subir. Segure uma seta ao apertar para ajustar nessa direção. |
| X | Voltar à mira com o mesmo ângulo e força |
| H | Mostrar ou ocultar a dica na mira, após um erro ou durante a pausa antes de lançar |
| Enter / Esc | Pausar ou continuar |
| L | Alternar entre português e inglês |

Os pontos turquesa da **Dica** mostram o início do voo. Se errar, os pontos cinza marcam a última tentativa até o próximo lançamento. Depois do carimbo **Entregue**, pressione **Z** para avançar.

- Na **Curva de Maré**, o lançamento é 20% mais rápido. Dentro do círculo pontilhado, a gravidade puxa a carta para o centro da lua. A dica mostra duas opções para passar por cima ou por baixo, ambas sem ajuste.
- No **Farol da Sombra**, lance alto e escolha quando usar o ajuste para passar pelo pico. A dica mostra só o começo da trajetória.

Cada rota tem um selo. Ao conseguir o terceiro selo, em qualquer ordem, pressione **Z** para abrir o cartão-postal. **Rejogar** leva você de volta à Agência Aurora com os selos que já ganhou. Você também pode escolher **Ver cartão-postal** na tela inicial.

## Som e pausa

A música começa ao entrar em uma rota. Cada uma tem seu próprio arranjo do tema. Tentar de novo com **X** mantém a música tocando. Há efeitos diferentes para o lançamento, o ajuste, o erro e a entrega.

Pressione **Enter** ou toque em **Pausar** para ligar ou desligar **Música** e **Efeitos** separadamente. Se você mudar de aba, o jogo pausa e solta os controles. Use **Continuar** para retomar o voo e a música de onde pararam.

## Salvamento local

O navegador salva as rotas concluídas, o idioma e as preferências de música e efeitos em `localStorage`, na chave `correio-lunar:save:v1`.

Ao recarregar, você volta à tela inicial com os selos conquistados e a primeira rota pendente selecionada. O voo em andamento é descartado. Use o mesmo navegador e endereço, inclusive a porta. Limpar os dados do site apaga o progresso.

Se o armazenamento estiver bloqueado, cheio ou com dados inválidos, um aviso indica que o progresso da sessão será perdido ao recarregar. Você pode continuar jogando.

## Verificar

```powershell
npm.cmd run check
npm.cmd run preview
```

O primeiro comando testa a navegação, a animação, os voos e o salvamento, verifica as rotas e os tipos e gera o site estático em `apps/web/dist`. O segundo serve esse build localmente.

Para conferir só as rotas, rode `npm.cmd run verify:routes`. O verificador testa 140 combinações de ângulo e força por rota, compara quatro variações com semente fixa e repete os lançamentos vencedores no mesmo motor do jogo. No farol, também mede o intervalo para acertar o ajuste. A saída revela as soluções.

## Estrutura

- [apps/web](apps/web) desenha a cena em Canvas, toca os sons com a Web Audio API e cuida do teclado, do toque e dos textos.
- [packages/engine](packages/engine) simula o voo em 60 passos por segundo e controla o estado do jogo em TypeScript, sem depender do navegador.

Testado com Node.js 24.24.0, npm 11.1.0, TypeScript 6.0.3 e Vite 8.4.1.
