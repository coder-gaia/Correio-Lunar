**Português (Brasil)** · [English](README.en.md)

# Correio Lunar

Um jogo de entregas entre luas, direto no navegador. Mire na bandeira, escolha a força do lançamento e use um único ajuste em pleno voo para acertar a entrega.

**Em desenvolvimento.** A tela inicial já tem uma carta animada, o guia de controles e a troca de idioma. A primeira entrega, na Agência Aurora, será a próxima etapa.

## Rodar no Windows

Na raiz do monorepo, com [Node.js](https://nodejs.org/) 24 ou superior, execute no PowerShell

```powershell
npm.cmd ci
npm.cmd run dev
```

Abra o endereço local indicado pelo Vite. Use **Como jogar** ou **Z** para abrir o guia, **Voltar**, **X** ou **Esc** para sair e **PT / EN** ou **L** para mudar o idioma em qualquer tela.

## Verificar

```powershell
npm.cmd run check
npm.cmd run preview
```

O primeiro comando testa a navegação e a animação, verifica os tipos e gera o site estático em `apps/web/dist`. O segundo serve esse build localmente. Abra o guia, mude o idioma e volte. A tela inicial deve continuar no idioma escolhido.

## Estrutura

- [apps/web](apps/web) desenha a cena em Canvas e cuida do teclado, do toque e dos textos.
- [packages/engine](packages/engine) controla o estado do jogo e a animação em TypeScript, sem depender do navegador.

Testado com Node.js 24.24.0, npm 11.1.0, TypeScript 6.0.3 e Vite 8.4.1.
