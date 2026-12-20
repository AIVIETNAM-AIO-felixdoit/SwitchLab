![SwitchLab. Build circuits with one key.](docs/cover.png)

# SwitchLab

**A one-switch circuit lab for students who cannot drag wires.**

[![Live lab](https://img.shields.io/badge/Open-SwitchLab-603ce4)](https://switchlab-accessed.vercel.app/) ![React](https://img.shields.io/badge/React-19-23597c) ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6) ![AccessED Hacks](https://img.shields.io/badge/AccessED-Hacks-623be7)

- **[Workbench](https://switchlab-accessed.vercel.app/)** opens without an account.
- **[Fan challenge](https://switchlab-accessed.vercel.app/?challenge=SL-6-fan-10)** starts from an empty board with a current target.
- **[Classic lab](https://switchlab-accessed.vercel.app/?classic)** has three shorter experiments.
- **[AccessED Hacks](https://accessed-hacks.devpost.com/)** inspired this solo project, developed in December 2026.

## The barrier

A learner knows where a wire should go. The simulation requires holding down a pointer, moving it across the screen and releasing it on a tiny terminal. A learner who can reliably activate one switch should be able to decide where the wire goes and observe the same result.

Open the workbench and press **Space**. When the outline reaches **Close switch**, press again. The lamp lights up and a fan spins. The two branch currents add to 0.90 A. All controls participate in the scan, including Pause. Escape stops scanning. Tab and Enter work separately.

![Two parallel branches with a fan, a rheostat and a bulb](docs/lab.png)

## Build and investigate

Select **New circuit** and **Empty board**. Press Space once to begin scanning and once per selection.

1. Choose Battery, Fan and A1. Put the Rheostat at A2.
2. Connect wires adds a common return switch. Close it. A 6 V source drives 0.30 A through two 10 Ω loads.
3. Choose Less resistance. The fan now gets 4 V and the rheostat gets 2 V. Select Supply on the meter to probe either part. The current is 0.40 A.
4. Open Plot to compare up to 12 recent states. Break a connection under Edit wiring. Look for the change in current and use Undo to test your prediction.

The back row A and front row B form two parallel branches. Each accepts up to three series loads. Selecting an occupied socket replaces its part and clears the row's connections. X-ray shows paths through loads. Rotate the board or switch to a top view to inspect the wiring.

![Current paths in X-ray mode](docs/xray.png)

## Learning and teaching

The Academy has 15 experiments. Start with continuity, then explore voltage division, parallel paths and fault isolation. The final task asks for a 0.40 A fan circuit from a blank board. Progress groups solutions by topic and records how many changes each solution took. Completion measures task performance only.

Teacher studio generates a code and shareable link from a load, voltage and resistance. For example, `SL-6-fan-10` asks for 0.300 A with a 6 V supply. The browser validates the code locally. The code contains the target settings, so it is intended for practice.

## Inclusive controls and privacy

- The scanner prioritizes likely actions after each choice. Its interval can be 0.9, 1.6, 2.4 or 4 seconds.
- High contrast, reduced motion, optional sounds, labels and numeric readings let learners change how feedback appears. A text summary replaces 3D when WebGL 2 is unavailable.
- Voice commands are optional. Browser speech recognition may send microphone audio to the browser vendor. It requires explicit activation for each command. Keyboard operation works offline.
- After the first successful production load and cache installation, the lab can reopen offline. The workbench keeps up to 100 solution records in local storage. The classic lab uses IndexedDB separately. Clear each history before handing a shared browser to another learner. Settings and unfinished builds reset on reload.

## How it works

```mermaid
flowchart LR
 A[Space, pointer or speech] --> B[Workbench state]
 B --> C[DC solver]
 C --> D[3D scene and meter]
 C --> E[Challenge checks]
 B --> F[Measurement history]
 E --> G[Local progress]
```

[The workbench](src/main.tsx) uses the same [solver](src/circuit.ts) for feedback, [3D components](src/Table.tsx), [graphs](src/Trace.tsx) and challenge checks. In each connected branch, the solver divides battery voltage by the sum of load resistances. It adds branch currents at the source and uses the current in each row to calculate individual voltage drops.

| Feature | Scope |
|---|---|
| Wiring | Six fixed sockets, a battery and a common switch. Wire segments join adjacent occupied terminals in each branch. |
| Measurements | Ideal DC calculations. A component probe reports its voltage drop. The supply Ω reading is the effective load while current flows. |
| Devices | Fan, motor, lamp, LED module and buzzer use illustrative resistive equivalents. Rotor speed and light intensity are teaching cues. |
| Capacitors | Fully charged DC limit only. Identical capacitors in one branch share voltage equally. No charging transient or retained charge. |

## Run and verify

Use Node.js 22.23 or newer with npm. No secrets or environment variables are required.

```sh
npm ci
npm run dev
```

For a production check, leave the preview server running after the build.

```sh
npm test
npm run build
npx vite preview --port 4180
```

Run `node tests/workbench.mjs`, `node tests/browser.mjs` and `node tests/academy.mjs` in a second terminal with Google Chrome installed. The scripts use fresh browser contexts and write screenshots to the ignored work directory.

| Check | Observed result |
|---|---|
| Automated model tests | 26 passed, including a solution for each Academy task |
| Empty board, Space-only build after starting the scan | Fan at A1, rheostat at A2, 0.40 A after reducing resistance |
| Academy with WebGL disabled and a 180 ms scan interval injected by the test | 15 of 15 solved with Space alone |
| Probe at A1 | 4.00 V |
| Offline reload | Shared challenge opened and two completed lessons remained available |
| Narrow viewport | No horizontal overflow at 360 CSS pixels in the assignment view |

## Lessons from testing

Early wire ends stopped just before the terminals in the 3D view. Adding visible junctions made it possible to trace the two branches. A second problem appeared when an offline reload retrieved HTML but missed cached scripts. Static asset matching now ignores differences in request headers, and challenge URLs use the cached app shell.

These checks used desktop Chrome. I have yet to test physical switches, speech recognition across browsers, screen readers, older phones or learning outcomes in a classroom. I would next compare scan orders with learners and measure how often they miss their intended target.

## Credits

I built the scan controls, circuit model, lesson checks and procedural parts for this project. The classic lab preserves the first iteration. Dependencies include React, Three.js, React Three Fiber, Motion, Vite, Tailwind CSS and Playwright. Icons come from Lucide (ISC). Fontsource packages Manrope (SIL OFL 1.1). The [lockfile](package-lock.json) records dependency versions. All circuit examples are synthetic.
