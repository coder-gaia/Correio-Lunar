[Português (Brasil)](README.md) · **English**

# Correio Lunar

A delivery game set between moons, played in your browser. Aim at the flag, choose your launch power and use one mid-flight adjustment to land the parcel.

**In development.** The title screen features an animated letter, a controls guide and a language switch. The first delivery at Aurora Station is next.

## Run on Windows

With [Node.js](https://nodejs.org/) 24 or later installed, run these commands in PowerShell from the monorepo root.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local address printed by Vite. Choose **PT / EN** or press **L** to switch languages on either screen. Use **How to play** or **Z** to open the guide and **Back**, **X** or **Esc** to return.

## Verify

```powershell
npm.cmd run check
npm.cmd run preview
```

The first command tests navigation and animation, checks types and builds the static site in `apps/web/dist`. The second serves that build locally. Open the guide, switch languages and go back. The title screen should keep the selected language.

## Structure

- [apps/web](apps/web) draws the scene on Canvas and handles keyboard input, touch and text.
- [packages/engine](packages/engine) manages game state and animation in TypeScript independently of the browser.

Tested with Node.js 24.24.0, npm 11.1.0, TypeScript 6.0.3 and Vite 8.4.1.
