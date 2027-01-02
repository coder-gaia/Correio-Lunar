[Português (Brasil)](README.md) · **English**

# Correio Lunar

**[Play in your browser](https://lunar.alexandregaia.me/)**

Three deliveries between moons, one nudge per flight. Aim at the flag, choose your launch power and land the letter on the platform. Play in your browser with a keyboard or touch controls.

<a href="https://lunar.alexandregaia.me/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/tidal-bend.png">
    <img src="docs/gameplay.gif" alt="Play Correio Lunar. The demo shows all three deliveries, from Aurora Station to Shadow Beacon.">
  </picture>
</a>

## How to play

Press **L** for English, then select **Play** or press **Z**. Your first trip starts at Aurora Station. Use the arrows on the title screen to pick another route. The controls are also listed in the pause menu.

| Key | Action |
| --- | --- |
| ← / → | Raise or lower the launch angle |
| ↑ / ↓ | Increase or decrease power |
| Z | Launch. Release and tap again in flight to nudge up. Hold an arrow while tapping to nudge in that direction. |
| X | Return to aiming with the same angle and power |
| H | Toggle the hint while aiming, after a miss or while paused before launch |
| Enter / Esc | Pause or resume |
| L | Switch between Portuguese and English, even in flight |

The turquoise **Hint** dots show the start of a throw. If you miss, gray dots trace your last attempt until you launch again. After the **Delivered** stamp, press **Z** to advance.

- At **Aurora Station**, experiment with launch power. You can land without a nudge.
- At **Tidal Bend**, launches are 20% faster. Inside the dotted circle, gravity pulls the letter toward the moon's center. The hint shows paths over and under the moon.
- At **Shadow Beacon**, launch high and time your nudge to clear the peak. The lighthouse beam is part of the scenery.

Each route earns you a different stamp. Collect all three in any order, then press **Z** to open the postcard. **Replay** takes you back to Aurora Station with your stamps intact. You can also choose **View postcard** on the title screen.

## Sound and pause

Music starts when you enter a route. Each route has its own arrangement of the theme. Retrying with **X** keeps the music playing. Launches, nudges, misses and deliveries each have a distinct sound.

Press **Enter** or tap **Pause** to switch **Music** and **Effects** on or off independently. Switching tabs pauses the game and releases held controls. Choose **Resume** to pick up the flight and music where you left off.

## Local saves

The game saves your stamps, language and audio preferences in this browser's `localStorage` under `correio-lunar:save:v1`. When you return, the title screen selects the first unfinished route. Flights in progress are discarded.

Each combination of protocol, hostname and port has its own save. That's why the development server and the local preview can show different stamps. Clearing site data erases progress.

If storage is blocked, full or contains invalid data, the game warns you that changes in this session will be lost on reload. You can keep playing.

## Run locally

Install [Node.js](https://nodejs.org/) 24 or later. Run these commands in Windows PowerShell from the monorepo root. On macOS or Linux, use `npm` in place of `npm.cmd`.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the address printed by Vite. To try the production build, stop the server with **Ctrl+C** and run the commands below. Route verification prints solutions in the terminal.

```powershell
npm.cmd run check
npm.cmd run preview
```

The `check` command runs the tests, verifies routes, checks types and builds the static site in `apps/web/dist`. The `preview` command serves that directory locally. To build just the site, run `npm.cmd run build`.

Run `npm.cmd run verify:routes` to check just the routes. It tries 140 angle and power combinations per route, compares four variations using a fixed seed and replays the winning throws in the game engine. It also measures the timing window for the final nudge.

## Structure

- [apps/web](apps/web) draws the scene on Canvas, plays sounds through the Web Audio API and handles keyboard input, touch and text.
- [packages/engine](packages/engine) runs the flight simulation at 60 ticks per second and manages game state in TypeScript independently of the browser.

Tested with Node.js 24.24.0, npm 11.1.0, TypeScript 6.0.3 and Vite 8.4.1.
