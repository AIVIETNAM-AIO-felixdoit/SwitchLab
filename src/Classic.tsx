import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react";
import {
  FlaskConical,
  BookOpen,
  ChartNoAxesColumn,
  Settings2,
  Volume2,
  VolumeX,
  RotateCcw,
  Lightbulb,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  ChevronLeft,
  Zap,
  Activity,
  Cable,
  Check,
  Play,
  Pause,
  Expand,
  Shrink,
  SlidersHorizontal,
  HelpCircle,
  ArrowRight,
  Keyboard,
  Timer,
  Eye,
  Trash2,
  X,
  SquareActivity,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import { measure, lessons, solved } from "./model";
const Bench = lazy(() => import("./Bench"));
const webgl = !!document.createElement("canvas").getContext("webgl2");
class Guard extends React.Component<
  React.PropsWithChildren<{ fallback: React.ReactNode }>
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
let audio: AudioContext | undefined;
function ping() {
  try {
    audio ??= new AudioContext();
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.frequency.value = 660;
    osc.connect(gain);
    gain.connect(audio.destination);
    gain.gain.value = 0.09;
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.24);
    osc.start();
    osc.stop(audio.currentTime + 0.25);
  } catch {}
}
const db = new Promise<IDBDatabase | null>((resolve) => {
  try {
    const req = indexedDB.open("switchlab", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("local");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  } catch {
    resolve(null);
  }
});
export default function App() {
  const [page, setPage] = useState("Lab"),
    [i, lesson] = useState(0),
    [closed, flip] = useState(false),
    [connected, wire] = useState(true),
    [extra, resist] = useState(false);
  const [sound, mute] = useState(false),
    [still, reduce] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [contrast, setContrast] = useState(false),
    [wide, expand] = useState(false);
  const [scan, setScan] = useState(-1),
    [delay, speed] = useState(1800),
    [hint, show] = useState(false),
    [confirm, ask] = useState(false);
  const [stats, save] = useState([0, 0, 0]),
    [loaded, ready] = useState(false),
    [persistent, persist] = useState(false);
  const app = useRef<HTMLDivElement>(null);
  const { current, resistance, power } = measure(closed, connected, extra);
  const win = solved(i, current),
    active = scan >= 0;
  const [title, goal, why] = lessons[i];
  function go(p: string) {
    setPage(p);
    ask(false);
    expand(false);
    window.scrollTo(0, 0);
  }
  function start(n: number) {
    lesson(n);
    flip(n === 1);
    wire(n !== 2);
    resist(false);
    show(false);
    go("Lab");
  }
  useEffect(() => {
    db.then((d) => {
      if (!d) {
        ready(true);
        return;
      }
      const r = d.transaction("local").objectStore("local").get("stats");
      r.onsuccess = () => {
        if (r.result) save(r.result);
        persist(true);
        ready(true);
      };
      r.onerror = () => ready(true);
    });
  }, []);
  useEffect(() => {
    if (loaded && persistent)
      db.then((d) => {
        if (d) {
          const t = d.transaction("local", "readwrite");
          t.onabort = () => persist(false);
          t.objectStore("local").put(stats, "stats");
        }
      });
  }, [stats, loaded, persistent]);
  useEffect(() => {
    if (win && loaded)
      save((old) => old.map((v, k) => (k === i ? Math.abs(v) || 1 : v)));
  }, [win, i, loaded]);
  function act(fn: () => void) {
    if (sound) ping();
    save((s) => s.map((v, k) => (k === i && v <= 0 ? v - 1 : v)));
    fn();
  }
  function controls() {
    return Array.from(
      app.current!.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
    )
      .filter((b) => b.offsetWidth)
      .sort(
        (a, b) => Number(a.dataset.order || 5) - Number(b.dataset.order || 5),
      );
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === "Tab" || e.key === "Escape") {
        setScan(-1);
        return;
      }
      if (e.code !== "Space" || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (e.repeat) return;
      if (!active) {
        setScan(0);
        return;
      }
      controls()[scan]?.click();
    };
    document.addEventListener("keydown", key);
    const list = controls(),
      b = list[scan];
    if (b) {
      b.classList.add("target");
      b.focus({ preventScroll: true });
      const r = b.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight)
        b.scrollIntoView({ block: "center" });
    }
    const timer = active
      ? window.setTimeout(() => setScan((scan + 1) % list.length), delay)
      : 0;
    return () => {
      clearTimeout(timer);
      b?.classList.remove("target");
      document.removeEventListener("keydown", key);
    };
  });
  const fallback = (
    <div className="schematic">
      6 V ── {extra ? "20" : "10"} Ω ── {current ? "☀ On" : "Off"}
      <br />
      {connected ? "Wire connected" : "Wire broken"} · Switch{" "}
      {closed ? "closed" : "open"}
    </div>
  );
  function row(label: string, Icon: typeof Zap, fn: () => void, order = 1) {
    return (
      <button data-order={order} className="row" onClick={fn}>
        <Icon />
        {label}
        <ChevronRight className="ml-auto" />
      </button>
    );
  }
  return (
    <div
      ref={app}
      className={contrast ? "contrast" : ""}
      onClickCapture={(e) => {
        if (!(e.target as Element).closest("button")) return;
        if (e.detail) setScan(-1);
        else if (active) setScan(0);
      }}
    >
      <a
        href="/"
        style={{
          display: "block",
          textAlign: "center",
          padding: 8,
          color: "#5232d7",
        }}
      >
        Return to Workbench
      </a>
      <header>
        <div className="shell flex items-center justify-between">
          <div className="brand">
            <img width="38" src="/bolt.svg" alt="" />
            SwitchLab
          </div>
          <nav>
            {[
              ["Lab", FlaskConical],
              ["Lessons", BookOpen],
              ["Progress", ChartNoAxesColumn],
            ].map(([p, Icon]: any) => (
              <button
                key={p}
                aria-current={page === p ? "page" : undefined}
                onClick={() => go(p)}
              >
                <Icon />
                {p}
              </button>
            ))}
          </nav>
          <div className="flex gap-2">
            <button
              className="icon"
              aria-label={sound ? "Mute sound" : "Enable sound"}
              onClick={() => {
                if (!sound) ping();
                mute(!sound);
              }}
            >
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
            <button
              className="icon"
              aria-label="Settings"
              onClick={() => go("Settings")}
            >
              <Settings2 />
            </button>
          </div>
        </div>
      </header>
      <main className="shell">
        {page === "Lab" ? (
          <>
            <div className="heading">
              <h1>Circuit lab</h1>
              <button onClick={() => go("Guide")}>
                <HelpCircle />
                How to play
              </button>
            </div>
            <div className={"layout " + (wide ? "wide" : "")}>
              <section className="board">
                <div className="field">
                  <div className="toolbar">
                    <strong className={current ? "lit" : ""}>
                      <span />
                      {current ? "Closed" : "Open"} circuit
                    </strong>
                    <button
                      className="icon"
                      aria-label="Reset circuit"
                      onClick={() => start(i)}
                    >
                      <RotateCcw />
                    </button>
                    <button
                      className="icon"
                      aria-label={wide ? "Restore view" : "Expand view"}
                      onClick={() => expand(!wide)}
                    >
                      {wide ? <Shrink /> : <Expand />}
                    </button>
                  </div>
                  <div className="scene" aria-hidden="true">
                    {webgl ? (
                      <Guard fallback={fallback}>
                        <Suspense fallback={fallback}>
                          <Bench
                            {...{ closed, connected, extra, current, still }}
                          />
                        </Suspense>
                      </Guard>
                    ) : (
                      fallback
                    )}
                  </div>
                  <span className="tag bat">Battery</span>
                  <span className="tag bulb">
                    Bulb · {current ? (extra ? "Dim" : "On") : "Off"}
                  </span>
                  <span className="tag sw">
                    Switch · {closed ? "Closed" : "Open"}
                  </span>
                  {extra && <span className="tag res">+10 Ω</span>}
                  {!connected && <span className="tag gap">Gap</span>}
                </div>
                <div className="meters" aria-live="polite">
                  {[
                    [Zap, "Voltage", "6.0 V"],
                    [Activity, "Current", current.toFixed(2) + " A"],
                    [SquareActivity, "Load", resistance + " Ω"],
                  ].map(([Icon, l, v]: any) => (
                    <div key={l}>
                      <Icon />
                      <div>
                        {l}
                        <b>{v}</b>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <aside>
                <div className="step">
                  <span>Experiment {i + 1} of 3</span>
                  <button
                    disabled={!i}
                    aria-label="Previous"
                    onClick={() => start(i - 1)}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    disabled={i === 2}
                    aria-label="Next"
                    onClick={() => start(i + 1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
                <div className="steps">
                  {lessons.map((_, k) => (
                    <div key={k} className={k <= i ? "filled" : ""} />
                  ))}
                </div>
                <div role="status">
                  <h2>{title}</h2>
                  <p>{goal}</p>
                </div>
                <div className="actions">
                  {win &&
                    row(
                      i < 2 ? "Next experiment" : "View progress",
                      Check,
                      () => (i < 2 ? start(i + 1) : go("Progress")),
                      0,
                    )}
                  {row(
                    closed ? "Open switch" : "Close switch",
                    closed ? ToggleRight : ToggleLeft,
                    () => act(() => flip(!closed)),
                  )}
                  {i === 2 &&
                    row(
                      connected ? "Disconnect wire" : "Reconnect wire",
                      Cable,
                      () => act(() => wire(!connected)),
                    )}
                  {row(
                    extra ? "Remove resistor" : "Add 10 Ω resistor",
                    SlidersHorizontal,
                    () => act(() => resist(!extra)),
                  )}
                </div>
                {win ? (
                  <motion.div
                    initial={{ opacity: still ? 1 : 0 }}
                    animate={{ opacity: 1 }}
                    className="success"
                    role="status"
                  >
                    <b>Experiment complete</b>
                    <br />
                    {why} Lamp power is {power.toFixed(2)} W.
                  </motion.div>
                ) : (
                  <>
                    <button
                      className="help"
                      data-order="2"
                      onClick={() => show(!hint)}
                    >
                      <Lightbulb />
                      {hint ? "Hide hint" : "Show hint"}
                    </button>
                    {hint && (
                      <p>
                        {
                          [
                            "Close the switch to join the two contacts.",
                            "Keep the switch closed and double the load to 20 Ω.",
                            "Check the lower left wire and the switch.",
                          ][i]
                        }
                      </p>
                    )}
                  </>
                )}
              </aside>
            </div>
          </>
        ) : (
          <section className="panel">
            <button onClick={() => go("Lab")}>
              <ChevronLeft />
              Back to lab
            </button>
            <h1>{page}</h1>
            {page === "Settings" ? (
              <>
                {row("Scan interval · " + delay / 1000 + " s", Timer, () =>
                  speed(
                    (
                      {
                        1800: 2600,
                        2600: 4000,
                        4000: 1000,
                        1000: 1800,
                      } as Record<number, number>
                    )[delay],
                  ),
                )}
                {row(
                  "Reduced motion · " + (still ? "On" : "Off"),
                  Activity,
                  () => reduce(!still),
                )}
                {row("High contrast · " + (contrast ? "On" : "Off"), Eye, () =>
                  setContrast(!contrast),
                )}
                {row("Sound · " + (sound ? "On" : "Off"), Volume2, () => {
                  if (!sound) ping();
                  mute(!sound);
                })}
                <p>
                  Settings reset on reload. Use a switch mapped to Space. Press
                  Escape to stop scanning.
                </p>
              </>
            ) : page === "Guide" ? (
              <>
                <h2>One key, three experiments</h2>
                <p>
                  Press Space once. Wait for the outline to reach the action you
                  want, then press Space again. It starts over after each
                  choice. Select Pause or press Escape to stop. Tab and Enter
                  also work.
                </p>
                <p>
                  Close the switch to complete the path. The moving dots
                  represent conventional current. Divide the battery voltage by
                  the total load to find current in amps. An open path carries
                  no current.
                </p>
                <p>
                  The lamp acts as a fixed 10 Ω resistor. Brightness illustrates
                  power, I²R. Real filaments change resistance as they heat up.
                </p>
                {row("Open settings", Settings2, () => go("Settings"))}
              </>
            ) : (
              <>
                <p>
                  {page === "Progress"
                    ? stats.filter((n) => n > 0).length +
                      " of 3 completed. " +
                      (persistent
                        ? "Progress is shared on this browser."
                        : "Session only.")
                    : "Choose an experiment to start fresh."}
                </p>
                {lessons.map(([t, g], k) => (
                  <div key={t}>
                    {row(t, stats[k] > 0 ? Check : FlaskConical, () =>
                      start(k),
                    )}
                    <p>
                      {page === "Lessons"
                        ? g
                        : stats[k] > 0
                          ? "Completed in " +
                            stats[k] +
                            (stats[k] === 1
                              ? " circuit action"
                              : " circuit actions across attempts")
                          : Math.abs(stats[k]) +
                            (stats[k] === -1
                              ? " action · Incomplete"
                              : " actions · Incomplete")}
                    </p>
                  </div>
                ))}
                {page === "Progress" &&
                  row(
                    confirm ? "Confirm clear progress" : "Clear progress",
                    Trash2,
                    () => {
                      if (confirm) save([0, 0, 0]);
                      ask(!confirm);
                    },
                    6,
                  )}
              </>
            )}
          </section>
        )}
        <footer>
          <span className="key">
            <Keyboard />
          </span>
          <div>
            <b>
              {active
                ? "Scanning every " + delay / 1000 + " s"
                : "One-switch mode"}
            </b>
            <p>
              Press <kbd>Space</kbd>{" "}
              {active ? "to choose the outlined action" : "to start scanning"}
            </p>
          </div>
          <button
            className="primary"
            data-order="3"
            onClick={() => setScan(active ? -1 : 0)}
          >
            {active ? <Pause /> : <Play />}
            {active ? "Pause" : "Start scanning"}
          </button>
        </footer>
      </main>
    </div>
  );
}
