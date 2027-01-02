**Português (Brasil)** · [English](README.en.md)

# Correio Lunar

**[Jogar no navegador](https://lunar.alexandregaia.me/)**

Três entregas entre luas, um ajuste por voo. Mire na bandeira, escolha a força do lançamento e leve a carta até a plataforma. Jogue direto no navegador, com o teclado ou por toque.

<a href="https://lunar.alexandregaia.me/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/curva-de-mare.png">
    <img src="docs/gameplay.gif" alt="Jogar Correio Lunar. A demonstração mostra as três entregas, da Agência Aurora ao Farol da Sombra.">
  </picture>
</a>

## Como jogar

Na primeira partida, escolha **Jogar** ou pressione **Z** para começar na Agência Aurora. Use as setas na tela inicial para escolher outra rota. O guia de controles também fica disponível na pausa.

| Tecla | Ação |
| --- | --- |
| ← / → | Aumentar ou diminuir o ângulo na mira |
| ↑ / ↓ | Aumentar ou diminuir a força |
| Z | Lançar. Solte e aperte de novo no ar para subir. Para ajustar em outra direção, segure a seta e toque em **Z**. |
| X | Voltar à mira mantendo o ângulo e a força |
| H | Mostrar ou ocultar a dica na mira, após um erro ou durante a pausa antes de lançar |
| Enter / Esc | Pausar ou continuar |
| L | Alternar entre português e inglês, até durante o voo |

Os pontos turquesa da **Dica** mostram o início do voo. Se errar, os pontos cinza marcam a última tentativa até o próximo lançamento. Depois do carimbo **Entregue**, pressione **Z** para avançar.

- Na **Agência Aurora**, aprenda a dosar a força. Dá para chegar à plataforma sem usar o ajuste.
- Na **Curva de Maré**, o lançamento é 20% mais rápido. Dentro do círculo pontilhado, a lua puxa a carta para o centro. A dica mostra como passar por cima ou por baixo.
- No **Farol da Sombra**, lance alto e escolha quando usar o ajuste para passar pelo pico. O feixe de luz é só parte da paisagem.

Cada rota tem um selo. Ao conseguir o terceiro selo, em qualquer ordem, pressione **Z** para abrir o cartão-postal. **Rejogar** leva você de volta à Agência Aurora com os selos que já ganhou. Você também pode escolher **Ver cartão-postal** na tela inicial.

## Som e pausa

A música começa ao entrar em uma rota. Cada uma tem seu próprio arranjo do tema. Tentar de novo com **X** mantém a música tocando. Há efeitos diferentes para o lançamento, o ajuste, o erro e a entrega.

Pressione **Enter** ou toque em **Pausar** para ligar ou desligar **Música** e **Efeitos** separadamente. Se você mudar de aba, o jogo pausa e solta os controles. Use **Continuar** para retomar o voo e a música de onde pararam.

## Salvamento local

O jogo salva os selos, o idioma e as preferências de áudio neste navegador, em `localStorage`, na chave `correio-lunar:save:v1`. Ao voltar, você começa na tela inicial com a primeira rota pendente selecionada. O voo em andamento é descartado.

Cada combinação de protocolo, domínio e porta tem seu próprio progresso. Por isso, o servidor de desenvolvimento e a prévia local podem mostrar selos diferentes. Limpar os dados do site apaga o progresso.

Se o armazenamento estiver bloqueado, cheio ou com dados inválidos, um aviso indica que o progresso da sessão será perdido ao recarregar. Você pode continuar jogando.

## Rodar localmente

Instale o [Node.js](https://nodejs.org/) 24 ou superior e execute os comandos na raiz do monorepo pelo PowerShell. No macOS ou Linux, use `npm` no lugar de `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço indicado pelo Vite. Para testar a versão de produção, pare o servidor com **Ctrl+C** e execute os comandos abaixo. A verificação das rotas revela as soluções no terminal.

```powershell
npm.cmd run check
npm.cmd run preview
```

O comando `check` executa os testes, verifica as rotas e os tipos e gera o site estático em `apps/web/dist`. O comando `preview` serve essa pasta localmente. Para gerar apenas o site, use `npm.cmd run build`.

Para conferir só as rotas, rode `npm.cmd run verify:routes`. O verificador testa 140 combinações de ângulo e força por rota, compara quatro variações com semente fixa e repete os lançamentos vencedores no mesmo motor do jogo. No farol, também mede o intervalo para acertar o ajuste.

## Estrutura

- [apps/web](apps/web) desenha a cena em Canvas, toca os sons com a Web Audio API e cuida do teclado, do toque e dos textos.
- [packages/engine](packages/engine) simula o voo em 60 passos por segundo e controla o estado do jogo em TypeScript, sem depender do navegador.

Testado com Node.js 24.24.0, npm 11.1.0, TypeScript 6.0.3 e Vite 8.4.1.
