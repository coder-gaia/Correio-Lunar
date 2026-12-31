[Português (Brasil)](README.md) · **English**

# Correio Lunar

A delivery game set between moons, played in your browser. Aim at the flag, choose your launch power and use one mid-flight adjustment to land the parcel.

**All three routes are playable.** Learn to launch at Aurora Station, skim over the moon at Tidal Bend and use your nudge to clear the peak at Shadow Beacon. The lighthouse beam is part of the scenery.

## Run on Windows

With [Node.js](https://nodejs.org/) 24 or later installed, run these commands in PowerShell from the monorepo root.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local address printed by Vite. Press **L** for English, then select **Play** or press **Z** to start. The **How to play** guide is also available when paused.

## Controls

Use the keyboard or tap the on-screen buttons.

| Key | Action |
| --- | --- |
| ← / → | Choose a route on the title screen. While aiming, raise or lower the angle. |
| ↑ / ↓ | Increase or decrease power |
| Z | Launch. Release and tap again in flight to nudge up. Hold an arrow while tapping to nudge in that direction. |
| X | Return to aiming with the same angle and power |
| H | Toggle the hint while aiming, after a miss or while paused before launch |
| Enter / Esc | Pause or resume |
| L | Switch between Portuguese and English |

The turquoise **Hint** dots show the start of a throw. If you miss, gray dots trace your last attempt until you launch again. After the **Delivered** stamp, press **Z** to advance. After Shadow Beacon, **Z** returns to the title screen.

- At **Tidal Bend**, launches are 20% faster. Inside the dotted circle, gravity pulls the letter toward the moon's center. The hint shows two paths, over and under the moon. Both work without a nudge.
- At **Shadow Beacon**, match the angle and power in the hint. Release **Z** after launch. When the arrow appears in the eclipse, tap **Z** again with no arrow keys held.

Switching tabs pauses the game and releases held controls. Choose **Resume** to continue the flight.

## Local saves

The browser saves stamps, language and separate music and effects preferences in `localStorage` under `correio-lunar:save:v1`. Both audio switches are on the pause screen. The game is still silent.

Reloading returns you to the title screen with your stamps and the first unfinished route selected. It discards any flight in progress. Use the same browser and address, including the port. Clearing site data erases progress.

If storage is blocked, full or contains invalid data, the game warns you that changes in this session will be lost on reload. You can keep playing.

## Verify

```powershell
npm.cmd run check
npm.cmd run preview
```

The first command tests navigation, animation, flight and saves, verifies the routes, checks types and builds the static site in `apps/web/dist`. The second serves that build locally.

Run `npm.cmd run verify:routes` to check just the routes. It tries 140 angle and power combinations per route, compares four variations using a fixed seed and replays the winning throws in the game engine. It also measures the timing window for the final nudge. The output contains spoilers.

## Structure

- [apps/web](apps/web) draws the scene on Canvas and handles keyboard input, touch and text.
- [packages/engine](packages/engine) runs the flight simulation at 60 ticks per second and manages game state in TypeScript independently of the browser.

Tested with Node.js 24.24.0, npm 11.1.0, TypeScript 6.0.3 and Vite 8.4.1.
