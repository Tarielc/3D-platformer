# 3D Platformer

**▶ Play the live demo: [3d-platformer-two.vercel.app](https://3d-platformer-two.vercel.app/)**

A cheerful 3D platformer that runs in the browser. Pick a hero, hop across floating islands, grab every star and reach the flag. It's built with Next.js, React Three Fiber and the Rapier physics engine, and it plays on desktop and on phones.

## Features

- **Three levels:** Floating Islands, Pipeline Lagoon and Rainbow Tower.
- **Three heroes:** Robot, Knight and Wizard. Your choice is remembered between visits.
- **Tight controls:** coyote time, jump buffering and short hops (let go of jump early for a smaller jump).
- **Level objects:**
  - Stars and diamonds to collect.
  - Checkpoints.
  - Springs that launch you high.
  - Bombs that go off one second after you touch them.
- **Touch controls on phones and tablets:** a floating joystick and a jump button. They only appear on touch screens.
- **Sound:** effects and looping music. Music volume and effects volume are set separately and saved. Music continues between levels that share a track.
- **Level results:** time, pickups found and falls, plus a little confetti.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | `W` `A` `S` `D` or arrow keys | Drag on the left half of the screen |
| Jump (hold for higher) | `Space` | **Jump** button |
| Pause | `Esc` or `P` | ⏸ button |

The game also pauses on its own when the window loses focus.

## Running it locally

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload. In dev builds you also get physics debug outlines and an FPS meter. |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

To test on a phone, run `npm run dev -- -H 0.0.0.0` and open `http://<your computer's IP>:3000` on the phone, on the same network.

## Tech stack

| | |
|---|---|
| Framework | [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript |
| 3D | [three.js](https://threejs.org), [React Three Fiber](https://r3f.docs.pmnd.rs), [drei](https://drei.docs.pmnd.rs) |
| Physics | [Rapier](https://rapier.rs) via [@react-three/rapier](https://github.com/pmndrs/react-three-rapier) |
| State | [Zustand](https://zustand.docs.pmnd.rs) |
| Audio | [Howler.js](https://howlerjs.com) |
| Styling | [Tailwind CSS](https://tailwindcss.com) 4 |
| Hosting | [Vercel](https://vercel.com) |

## How it works

```
src/
├─ app/            Routes: title screen (/), hero select (/select), game (/play/[level])
├─ ui/             Menus and shared UI styles
└─ game/
   ├─ Game.tsx     Canvas + physics world
   ├─ player/      Character controller, model and animations, follow camera
   ├─ level/       Level loading (parseLevel), bombs, springs
   ├─ hud/         HUD, pause menu, results screen, touch controls
   ├─ audio/       Sound effects and music
   ├─ store/       Game state and saved settings
   ├─ config/      Tuning values (speeds, gravity, jump) and key bindings
   └─ events.ts    One-off gameplay events (jump, land, launch, explosion)
```

- **The player** is a kinematic capsule moved by Rapier's character controller. It runs in a fixed 60 Hz physics step, so movement feels the same at any frame rate.
- **Everything else follows events.** Gameplay code announces what happened (`jump`, `launch`, `explosion`). The HUD, audio and visual effects listen and react, so gameplay code never calls them directly.
- **Feel values live in one place.** Jump height, speeds, gravity, the bomb fuse and spring strength are all in [`src/game/config/tuning.ts`](src/game/config/tuning.ts).

## Building levels

Levels are modelled in Blender and exported as `.glb` files to `public/models/`. When a level loads, [`parseLevel`](src/game/level/parseLevel.ts) reads it and decides what each object is from its **name**:

| Object name | Becomes |
|---|---|
| `spawn` | Where the player starts. Required. |
| `col_*` | Invisible convex collider (boxes, ramps) |
| `colmesh_*` | Invisible exact-mesh collider (complex shapes) |
| `trig_killzone*` | Falling in means losing a life |
| `trig_checkpoint*` | Sets the respawn point |
| `trig_goal*` | Finishes the level |
| `star_*`, `diamond_*` | Pickups |
| `bomb_*` | Bomb. The fuse starts when the player touches it. |
| `spring_*` | Launch pad |
| anything else | Visible scenery that casts and receives shadows |

To add a level, export it to `public/models/`, then add an entry to `LEVELS` in [`src/game/level/level.ts`](src/game/level/level.ts) with the model path, scene name, title and music track.

## Credits

- Sound effects: [Impact Sounds](https://kenney.nl/assets/impact-sounds) by [Kenney](https://kenney.nl) (CC0)
