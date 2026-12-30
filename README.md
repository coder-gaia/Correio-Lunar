**Português (Brasil)** · [English](README.en.md)

# Correio Lunar

Um jogo de entregas entre luas, direto no navegador. Mire na bandeira, escolha a força do lançamento e use um único ajuste em pleno voo para acertar a entrega.

**A primeira entrega já está jogável.** Na Agência Aurora, acerte a plataforma listrada da outra lua. Se errar, os pontos marcam o caminho da última tentativa até o próximo lançamento. As outras duas rotas ainda estão em desenvolvimento.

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
| ← / → | Elevar ou baixar o ângulo |
| ↑ / ↓ | Aumentar ou diminuir a força |
| Z | Lançar. Solte e aperte de novo no ar para subir. Segure uma seta ao apertar para ajustar nessa direção. |
| X | Voltar à mira com o mesmo ângulo e força |
| Enter / Esc | Pausar ou continuar |
| L | Alternar entre português e inglês |

Depois do carimbo **Entregue**, pressione **Z** para jogar de novo com os valores iniciais. Se você mudar de aba, o jogo pausa e solta os controles. Use **Continuar** para retomar o voo.

## Salvamento local

O navegador salva os carimbos, o idioma e as preferências de música e efeitos em `localStorage`, na chave `correio-lunar:save:v1`. Os dois ajustes de áudio ficam na pausa. O jogo ainda não tem som.

Ao recarregar, você volta à tela inicial com os carimbos conquistados. O voo em andamento é descartado. Use o mesmo navegador e endereço, inclusive a porta. Limpar os dados do site apaga o progresso.

Se o armazenamento estiver bloqueado, cheio ou com dados inválidos, um aviso indica que o progresso da sessão será perdido ao recarregar. Você pode continuar jogando.

## Verificar

```powershell
npm.cmd run check
npm.cmd run preview
```

O primeiro comando testa a navegação, a animação, a física do voo e o salvamento, verifica os tipos e gera o site estático em `apps/web/dist`. O segundo serve esse build localmente.

## Estrutura

- [apps/web](apps/web) desenha a cena em Canvas e cuida do teclado, do toque e dos textos.
- [packages/engine](packages/engine) simula o voo em 60 passos por segundo e controla o estado do jogo em TypeScript, sem depender do navegador.

Testado com Node.js 24.24.0, npm 11.1.0, TypeScript 6.0.3 e Vite 8.4.1.
