![SwitchLab. One key. Three experiments.](docs/cover.png)

# SwitchLab

**A one-switch circuit lab for students who cannot drag wires.**

[![Live lab](https://img.shields.io/badge/Open-SwitchLab-603ce4)](https://switchlab-accessed.vercel.app/) ![React](https://img.shields.io/badge/React-19-23597c) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![AccessED Hacks](https://img.shields.io/badge/AccessED-Hacks-623be7)

- **[Live lab](https://switchlab-accessed.vercel.app/)** opens without an account.
- **[AccessED Hacks](https://accessed-hacks.devpost.com/)** inspired this solo prototype, built in December 2026.
- **[Browser test](tests/browser.mjs)** replays the three tasks with Space.

## The barrier

A student can predict what happens when a switch closes. A simulation that requires holding a pointer down, moving to another terminal and releasing it precisely can prevent that student from testing the prediction.

In SwitchLab, press **Space**, wait for **Close switch** to be outlined and press **Space** again. The meter moves from 0.00 to 0.60 A. You can make that choice with a single switch mapped to Space.

![The closed circuit and its meter](docs/lab.png)

## Three experiments

1. Light the bulb. Follow the path through the battery, lamp and switch.
2. Keep the same battery and halve the current. Compare the glow and meter after adding resistance.
3. Find two breaks in the circuit. Closing the switch alone leaves the current at zero. Reconnect the loose wire to restore the path.

Progress counts circuit changes through the first successful solution across attempts. It records task completion. It cannot tell whether a learner understood the physics.

## Inclusive controls

Scanning starts with the experiment actions. The moving outline also moves keyboard focus. Press Space to select, or wait for another cycle. Pause is part of the scan. Escape stops it immediately. Tab and Enter work independently. Settings cycle through 1, 1.8, 2.6 and 4 seconds per target. Reduced motion stops the current markers. Text labels and meter readings work with audio muted. A text view replaces the 3D scene when WebGL 2 is unavailable.

The production service worker caches the lab after a successful first load. Progress stays in IndexedDB on this browser. On a shared device, open Progress and select Clear progress twice before handing it over.

## How it works

```mermaid
flowchart LR
  A[Space or click] --> B[React controls]
  B --> C[Series circuit model]
  C --> D[Three.js scene]
  C --> E[Meter and feedback]
  E --> F[Local progress]
```

[Controls](src/main.tsx) pass switch, wire and resistor states to [the model](src/model.ts). The [3D scene](src/Bench.tsx) draws the same state with procedural meshes. The battery is an ideal 6 V source. With a continuous path, current is 6 divided by load resistance. A fixed 10 Ω lamp dissipates 3.6 W alone and 0.9 W with another 10 Ω in series. The glow and dot speed are illustrations. Real lamps heat up and change resistance.

## Run locally

Use Node.js 22.23 or newer and npm. No environment variables, API keys or backend are needed.

```sh
npm ci
npm run dev
```

For a production check, run the following commands and leave the preview server running.

```sh
npm test
npm run build
npx vite preview --port 4180
```

With Google Chrome installed, run `node tests/browser.mjs` in a second terminal. This writes gallery images under submission/.

## Checks and limits

| Chrome or model check | Result |
|---|---|
| Switch, wire and resistor combinations | 8 of 8 passed |
| Space-only path from first load to progress | 3 of 3 tasks completed |
| Reload offline and read saved progress | 3 completions retained |
| Clear progress | 0 completions left |
| 360 px viewport | No horizontal overflow in the completed first task |

The first offline test loaded HTML but missed cached scripts on the local preview server. The server varied responses by request headers. For the lab’s static files the worker now matches by URL across those header differences. An early layout also put labels over the return wire. Moving them below the circuit keeps the broken connection visible.

These are automated checks on desktop Chrome. Physical switches, screen readers, older phones and classroom use still need testing. My next question for learners is whether restarting the scan at the first action saves time or makes repeated selections harder.

## Credits

I built the scanner, lesson logic, circuit model and 3D parts for this project. React, React Three Fiber, Three.js, Motion, Vite, Tailwind CSS and Playwright provide rendering, tooling and tests. Icons come from Lucide (ISC), and Manrope is bundled through Fontsource (SIL OFL 1.1). The lab uses synthetic circuit states and no student records. See [the lockfile](package-lock.json) for dependency versions.
