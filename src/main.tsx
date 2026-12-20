import Trace from "./Trace";
import React, { lazy, Suspense, useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react";
import {
  BatteryFull,
  ToggleRight,
  Fan,
  Lightbulb,
  Settings2,
  Sun,
  AudioLines,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  CircuitBoard,
  BookOpen,
  ChartNoAxesCombined,
  GraduationCap,
  Keyboard,
  X,
  SlidersHorizontal,
  ScanLine,
  Play,
  Pause,
  Trash2,
  Undo2,
  Cable,
  Volume2,
  Mic,
  Check,
  ChevronRight,
  ChevronLeft,
  Activity,
  Box,
  Radio,
  Eye,
  HelpCircle,
  Atom,
  ChevronsUpDown,
  Zap,
  Square,
  Layers,
  MousePointer2,
} from "lucide-react";
import {
  sample,
  blank,
  solve,
  lessons,
  assignment,
  names,
  ports,
  resistance,
  Kind,
  Board,
  Lesson,
} from "./circuit";
import "@fontsource-variable/manrope";
import "./studio.css";
const Lab3D = lazy(() => import("./Table")),
  Classic = lazy(() => import("./Classic"));
const icons = {
  cell: BatteryFull,
  switch: ToggleRight,
  fan: Fan,
  lamp: Lightbulb,
  motor: Atom,
  led: Sun,
  resistor: Activity,
  dial: SlidersHorizontal,
  cap: ChevronsUpDown,
  buzz: AudioLines,
};
const labels = [...ports, "Battery", "Switch"];
const kinds = Object.keys(names) as Kind[];
const webgl = !!document.createElement("canvas").getContext("webgl2");
class Safe extends React.Component<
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
type RecordItem = { id: number; count: number; amps: number; at: string };
const initial = () => sample(["fan", null, "dial", null, "lamp", null]);
const codeInit = new URLSearchParams(location.search).get("challenge") || "";
const shared = assignment(codeInit);
const f = (n: number) => (Number.isFinite(n) ? n.toFixed(2) : "∞");
function getLog(): RecordItem[] {
  try {
    return JSON.parse(localStorage.getItem("studio-history") || "[]");
  } catch {
    return [];
  }
}
function App() {
  const [b, set] = useState<Board>(shared?.board || initial()),
    [id, choose] = useState(shared ? 15 : -1),
    [custom, assign] = useState(shared),
    [history, log] = useState(getLog),
    [count, inc] = useState(0),
    [completed, finish] = useState(false);
  const [modal, open] = useState(""),
    [sel, select] = useState(0),
    [part, hold] = useState<Kind>("fan"),
    [past, undo] = useState<Board[]>([]),
    [notice, say] = useState(""),
    [scan, focus] = useState(-1),
    [delay, time] = useState(1600),
    [still, reduce] = useState(
      matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    [contrast, invert] = useState(false),
    [sound, audio] = useState(false),
    [xr, xray] = useState(false),
    [zoom, scale] = useState(1),
    [angle, rotate] = useState(-0.12),
    [top, view] = useState(false),
    [probe, read] = useState(0),
    [mode, setMode] = useState(0),
    [draft, edit] = useState(codeInit),
    [v, voltage] = useState(6),
    [load, device] = useState(0),
    [ohms, adjust] = useState(10),
    [listening, listen] = useState(false),
    [online, network] = useState(navigator.onLine);
  const root = useRef<HTMLDivElement>(null),
    speech = useRef<any>(null),
    audioCtx = useRef<AudioContext | null>(null);
  const m = solve(b),
    l: Lesson | undefined = id === 15 ? custom || undefined : lessons[id],
    won = l?.check(b, m),
    active = scan >= 0;
  function priority(k: Kind) {
    if (!b.cell && k === "cell") return 0.1;
    if (b.cell && !b.parts.some(Boolean) && k === "fan") return 0.1;
    if (
      b.parts.includes("fan") &&
      !b.parts.includes("dial") &&
      !b.sw &&
      k === "dial"
    )
      return 0.1;
    return 13 + kinds.indexOf(k) / 10;
  }
  const source = sel === 6 ? "cell" : sel === 7 ? "switch" : b.parts[sel];
  const targets = ["Supply", "Branch A", "Branch B", ...ports];
  const j = probe < 3 ? probe - 1 : Math.floor((probe - 3) / 3),
    r = m.rows[j],
    idx = r?.ids.indexOf(probe - 3) ?? -1;
  const cur = r ? r.amps : m.total,
    drop =
      probe === 0
        ? b.cell
          ? b.volts
          : 0
        : probe < 3
          ? r.connected && m.live
            ? b.volts
            : 0
          : r.drops[idx] || 0;
  const R =
    probe === 0
      ? cur
        ? drop / cur
        : Infinity
      : probe < 3
        ? r.ohms
        : idx >= 0
          ? resistance(b.parts[probe - 3]!, b)
          : Infinity;
  const reading = [drop, cur, R, cur * drop][mode],
    units = ["V", "A", "Ω", "W"];
  const status = !b.cell
    ? "Add a battery"
    : !b.sw
      ? "Add a switch"
      : !b.on
        ? "Open circuit"
        : m.total
          ? "Current flowing"
          : m.rows.some((r) => r.connected)
            ? "No steady current"
            : "Check wiring";
  const code =
    "SL-" +
    v +
    "-" +
    ["fan", "lamp", "motor", "buzz", "led"][load] +
    "-" +
    ohms;
  const link = location.origin + "/?challenge=" + code;
  const done = new Set(history.map((h) => h.id));
  function store(items: RecordItem[]) {
    log(items);
    try {
      localStorage.setItem("studio-history", JSON.stringify(items));
    } catch {
      say("Storage unavailable. Progress lasts for this session.");
    }
  }
  function tone(hz = 620) {
    if (!sound) return;
    try {
      const a = (audioCtx.current ??= new AudioContext());
      const osc = a.createOscillator(),
        g = a.createGain();
      osc.frequency.value = hz;
      osc.connect(g);
      g.connect(a.destination);
      g.gain.value = 0.07;
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.3);
      osc.start();
      osc.stop(a.currentTime + 0.3);
    } catch {}
  }
  useEffect(() => {
    if (won && !completed) {
      finish(true);
      store(
        [
          { id, count, amps: m.total, at: new Date().toLocaleDateString() },
          ...history,
        ].slice(0, 100),
      );
      tone(880);
    }
  }, [won, id, completed]);
  useEffect(() => {
    if (
      b.parts.some((k, i) => k === "buzz" && m.rows[Math.floor(i / 3)].amps > 0)
    )
      tone(330);
  }, [b, sound]);
  useEffect(() => {
    const check = () => network(navigator.onLine);
    window.addEventListener("offline", check);
    window.addEventListener("online", check);
    return () => {
      window.removeEventListener("offline", check);
      window.removeEventListener("online", check);
    };
  }, []);
  function go(p = "") {
    if (p !== "Voice commands" && listening) speech.current?.abort();
    open(p);
    say("");
    focus((n) => (n < 0 ? -1 : 0));
  }
  function reset(board: Board, n = -1) {
    window.scrollTo(0, 0);
    setMode(0);
    set(board);
    choose(n);
    inc(0);
    finish(false);
    undo([]);
    select(0);
    read(0);
    rotate(-0.12);
    scale(1);
    xray(false);
    view(false);
    go();
  }
  function change(fn: (c: Board) => void, msg = "") {
    const c = structuredClone(b);
    fn(c);
    undo([...past, b].slice(-50));
    set(c);
    inc(count + 1);
    go();
    say(msg);
  }
  function add(k: Kind) {
    if (k === "cell" || k === "switch") {
      const i = k === "cell" ? 6 : 7;
      select(i);
      if (i === 6 ? b.cell : b.sw) {
        go();
        say(names[k] + " selected");
        return;
      }
      change((c) => {
        if (i === 6) c.cell = true;
        else c.sw = true;
      }, names[k] + " installed");
      return;
    }
    hold(k);
    go("Place " + names[k]);
  }
  function place(i: number) {
    change(
      (c) => {
        c.parts[i] = part;
        c.links[Math.floor(i / 3)].fill(false);
      },
      names[part] + " in " + ports[i] + ". Connect the row to run it.",
    );
    select(i);
  }
  function pick(i: number) {
    select(i);
    if (i < 6) read(i + 3);
    else read(0);
    if ((i < 6 && !b.parts[i]) || (i === 6 && !b.cell) || (i === 7 && !b.sw)) {
      if (i >= 6) add(i === 6 ? "cell" : "switch");
      else go("Choose a part");
    } else go("Inspect");
  }
  function flip() {
    if (!b.sw) {
      add("switch");
      return;
    }
    change(
      (c) => {
        c.on = !c.on;
      },
      b.on ? "Switch open" : "Switch closed",
    );
  }
  function connect() {
    if (!b.parts.some(Boolean)) {
      say("Place a load first.");
      return;
    }
    change(
      (c) => {
        c.sw = true;
        c.links = m.rows.map((r) =>
          Array.from(
            { length: 4 },
            (_, i) => r.ids.length > 0 && i <= r.ids.length,
          ),
        );
      },
      "Wires connected. " +
        (!b.cell
          ? "Add a battery."
          : !b.on
            ? "Close the switch to run."
            : "Check the meter."),
    );
  }
  function turn(step: number) {
    if (!b.parts.includes("dial")) {
      say("Place a rheostat first.");
      return;
    }
    if (b.ohms + step < 0 || b.ohms + step > 30) {
      say("Resistance range is 0 to 30 ohms.");
      return;
    }
    change(
      (c) => {
        c.ohms = (c.ohms + 35 + step) % 35;
      },
      "Rheostat set to " + ((b.ohms + 35 + step) % 35) + " Ω",
    );
  }
  function quickVoltage() {
    change((c) => {
      c.volts = (c.volts % 12) + 3;
    });
  }
  function buttons() {
    return Array.from(
      root.current!.querySelectorAll<HTMLButtonElement>(
        (modal ? ".sheet " : "") + "button:not(:disabled)",
      ),
    )
      .filter((x) => x.offsetWidth > 0)
      .sort((a, b) => +(a.dataset.rank || 20) - +(b.dataset.rank || 20));
  }
  useEffect(() => {
    const a = buttons(),
      btn = a[scan];
    if (btn) {
      btn.classList.add("scanning");
      btn.focus({ preventScroll: true });
      const r = btn.getBoundingClientRect();
      if (r.top < 4 || r.bottom > innerHeight - 4)
        btn.scrollIntoView({ block: "center" });
    }
    if (
      modal &&
      !active &&
      !root.current!.querySelector(".sheet")?.contains(document.activeElement)
    )
      root
        .current!.querySelector<HTMLButtonElement>(".sheet button")
        ?.focus({ preventScroll: true });
    const timer = active
      ? window.setTimeout(() => focus((scan + 1) % a.length), delay)
      : 0;
    function press(e: KeyboardEvent) {
      if (e.key === "Escape") {
        go();
        focus(-1);
        (document.activeElement as HTMLElement)?.blur();
        return;
      }
      if (e.key === "Tab") {
        focus(-1);
        if (modal) {
          const items = Array.from(
            root.current!.querySelectorAll<HTMLElement>(
              ".sheet button:not(:disabled), .sheet input",
            ),
          );
          if (!items.includes(document.activeElement as HTMLElement)) {
            e.preventDefault();
            items[0]?.focus();
          } else if (e.shiftKey && document.activeElement === items[0]) {
            e.preventDefault();
            items.at(-1)?.focus();
          } else if (!e.shiftKey && document.activeElement === items.at(-1)) {
            e.preventDefault();
            items[0]?.focus();
          }
        }
        return;
      }
      if (
        e.code !== "Space" ||
        e.target instanceof HTMLInputElement ||
        e.altKey ||
        e.ctrlKey
      )
        return;
      e.preventDefault();
      if (e.repeat) return;
      if (!active) {
        focus(0);
        return;
      }
      btn?.click();
    }
    document.addEventListener("keydown", press);
    return () => {
      clearTimeout(timer);
      btn?.classList.remove("scanning");
      document.removeEventListener("keydown", press);
    };
  });
  function voice() {
    const ASR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!ASR) {
      say("Voice input is unavailable in this browser. Use Space instead.");
      return;
    }
    const a = (speech.current = new ASR());
    a.lang = "en-US";
    a.onend = () => listen(false);
    a.onerror = () => say("Microphone unavailable. Press Space for scanning.");
    a.onresult = (e: any) => {
      const t = e.results[0][0].transcript
        .toLowerCase()
        .replace(/[.?!]/g, "")
        .trim();
      if (t === "connect wires") connect();
      else if (t === "switch") flip();
      else if (t === "more resistance") turn(5);
      else if (t === "less resistance") turn(-5);
      else if (t === "x ray" || t === "x-ray") xray(!xr);
      else {
        say("Command not recognized. Try “switch”.");
        return;
      }
      open("");
    };
    try {
      a.start();
      listen(true);
    } catch {
      say("Voice input unavailable.");
    }
  }
  function teach(t: string) {
    const task = assignment(t);
    if (task) {
      assign(task);
      reset(task.board, 15);
    } else say("Check the code. Example SL-6-fan-10.");
  }
  const icon = (
    label: string,
    I: typeof Fan,
    fn: () => void,
    disabled = false,
  ) => (
    <button aria-label={label} title={label} disabled={disabled} onClick={fn}>
      <I />
    </button>
  );
  const slot = (i: number) =>
    labels[i] +
    " · " +
    (i === 6
      ? b.cell
        ? "Installed"
        : "Empty"
      : i === 7
        ? b.sw
          ? b.on
            ? "Closed"
            : "Open"
          : "Empty"
        : b.parts[i]
          ? names[b.parts[i]!]
          : "Empty");
  const scanBtn = (
    <button
      className="violet"
      data-rank={12}
      onClick={() => focus(active ? -1 : 0)}
    >
      {active ? <Pause /> : <Play />}
      {active ? "Pause scan" : "Start scan"}
    </button>
  );
  const parts = (choose = false) => (
    <div className="palette">
      {kinds
        .filter((k) => !choose || !["cell", "switch"].includes(k))
        .map((k, n) => {
          const I = icons[k];
          return (
            <button
              key={k}
              data-rank={choose ? 2 : priority(k)}
              onClick={() => {
                if (!choose) add(k);
                else {
                  hold(k);
                  change((c) => {
                    c.parts[sel] = k;
                    c.links[Math.floor(sel / 3)].fill(false);
                  });
                }
              }}
            >
              <span className={k}>
                <I />
              </span>
              {names[k]}
            </button>
          );
        })}
    </div>
  );
  const fallback = (
    <div className="diagram">
      {m.rows.map((r, k) => (
        <p key={k}>
          {k ? "B" : "A"} ·{" "}
          {r.ids.map((i) => names[b.parts[i]!]).join(" → ") || "Empty"} ·{" "}
          {f(r.amps)} A
        </p>
      ))}
    </div>
  );
  return (
    <div
      className={"studio " + (contrast ? "contrast" : "")}
      ref={root}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          if (e.detail) focus(-1);
          else if (active) focus(0);
        }
      }}
    >
      <header>
        <strong className="logo">
          <img src="/bolt.svg" width="37" alt="" />
          SwitchLab
        </strong>
        <nav>
          <button className="chosen" onClick={() => go("Bench menu")}>
            <CircuitBoard />
            Workbench
          </button>
          <button data-rank="10" onClick={() => go("Academy")}>
            <BookOpen />
            Academy
          </button>
          <button onClick={() => go("Progress")}>
            <ChartNoAxesCombined />
            Progress
          </button>
          <button onClick={() => go("Teacher studio")}>
            <GraduationCap />
            Teacher
          </button>
        </nav>
        <div className="tools">
          {icon("How to play", HelpCircle, () => go("Guide"))}
          {icon("Voice commands", Mic, () => go("Voice commands"))}
          {icon("Accessibility", Settings2, () => go("Accessibility"))}
        </div>
      </header>
      <main>
        <div className="heading">
          <div>
            <small>
              {l
                ? "Academy · " +
                  (id === 15
                    ? "Assignment"
                    : "Experiment " + (id + 1) + " of 15")
                : "Circuit workspace"}
            </small>
            <h1>{l ? l.title : "Free build"}</h1>
          </div>
          <div className="tools">
            {icon(
              "Undo",
              Undo2,
              () => {
                set(past.at(-1)!);
                undo(past.slice(0, -1));
                inc(count + 1);
                say("Last change undone");
              },
              !past.length,
            )}
            <button onClick={() => reset(l?.board || initial(), id)}>
              <RotateCcw />
              Reset
            </button>
            <button
              data-rank="9"
              className="new"
              onClick={() => go("New circuit")}
            >
              <Plus />
              New circuit
            </button>
          </div>
        </div>
        {l && (
          <div className={"goal " + (won ? "won" : "")}>
            <div>
              <b>{won ? "Solved! " : ""}</b>
              {won ? l.why : l.task}
            </div>
            {won && id < 14 && (
              <button
                data-rank="0.5"
                onClick={() => reset(lessons[id + 1].board, id + 1)}
              >
                Next lesson
                <ChevronRight />
              </button>
            )}
            <button
              onClick={() => {
                choose(-1);
                finish(false);
              }}
            >
              Exit lesson
            </button>
          </div>
        )}
        <div className="deck">
          <aside className="library">
            <h2>Components</h2>
            {parts()}
            <button
              className="wire"
              data-rank={
                b.parts.some(Boolean) &&
                m.rows.some((r) => r.ids.length && !r.connected)
                  ? 0.3
                  : 3
              }
              onClick={connect}
            >
              <Cable />
              Connect wires
            </button>
          </aside>
          <section className={"stage " + (xr ? "ray" : "")}>
            <div className="stageHead">
              <b role="status">
                <i className={m.total ? "live" : ""} />
                {status}
              </b>
              <button data-rank="6" aria-pressed={xr} onClick={() => xray(!xr)}>
                <ScanLine />
                X-ray
              </button>
            </div>
            <div className="world" aria-label="Circuit model">
              <Safe fallback={fallback}>
                <Suspense fallback={fallback}>
                  {webgl ? (
                    <Lab3D
                      {...{
                        b,
                        selected: sel,
                        pick,
                        xray: xr,
                        angle,
                        zoom,
                        still,
                        top,
                      }}
                    />
                  ) : (
                    fallback
                  )}
                </Suspense>
              </Safe>
            </div>
            <div className="orbit">
              {icon("Rotate left", RotateCcw, () => rotate(angle - 0.35))}
              {icon("Rotate right", RotateCw, () => rotate(angle + 0.35))}
              {icon("Zoom out", Minus, () => scale(zoom - 0.15), zoom <= 0.7)}
              {icon("Zoom in", Plus, () => scale(zoom + 0.15), zoom >= 1.6)}
              {icon("Top view", Layers, () => view(!top))}
              {icon("Reset camera", Box, () => {
                view(false);
                rotate(-0.12);
                scale(1);
              })}
            </div>
            <div className="rails">
              {m.rows.map((row, n) => (
                <button
                  key={n}
                  onClick={() => {
                    read(n + 1);
                    go("Wiring");
                  }}
                >
                  <strong>{n ? "B" : "A"}</strong>
                  <span>
                    {row.ids.map((i) => names[b.parts[i]!]).join(" + ") ||
                      "Empty row"}
                  </span>
                  <b>{f(row.amps)} A</b>
                </button>
              ))}
            </div>
          </section>
          <aside className="inspector">
            <div className="title">
              <h2>Multimeter</h2>
              <button
                className="trace"
                onClick={() => go("Measurement history")}
              >
                <Activity />
                Plot
              </button>
            </div>
            <div className="meter">
              <button onClick={() => go("Probe location")}>
                {targets[probe]}
                <ChevronsUpDown />
              </button>
              <output aria-live="polite">
                {f(reading)} <em>{units[mode]}</em>
              </output>
              <svg viewBox="0 0 240 15" aria-hidden="true">
                {Array.from({ length: 40 }, (_, i) => (
                  <rect
                    key={i}
                    x={i * 6}
                    width="4"
                    height={i % 5 ? 8 : 14}
                    rx="1"
                    fill={
                      i <
                      Math.min(
                        40,
                        Math.round((reading / [12, 3, 60, 28][mode]) * 40),
                      )
                        ? "#62e5d7"
                        : "#535575"
                    }
                  />
                ))}
              </svg>
              <div>
                {units.map((u, i) => (
                  <button
                    key={u}
                    title={["Voltage", "Current", "Resistance", "Power"][i]}
                    aria-pressed={mode === i}
                    onClick={() => setMode(i)}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div className="title">
              <h2>Controls</h2>
            </div>
            <button className="switchrow" data-rank="1" onClick={flip}>
              <span>
                {!b.sw
                  ? "Install switch"
                  : b.on
                    ? "Open switch"
                    : "Close switch"}
              </span>
              <i className={b.on ? "enabled" : ""} />
            </button>
            <button
              className="supply"
              disabled={!b.cell}
              data-rank="5"
              onClick={quickVoltage}
            >
              Battery <b>{b.cell ? b.volts + " V" : "Missing"}</b>
              <ChevronsUpDown />
            </button>
            <div className="dialrow">
              Rheostat <b>{b.parts.includes("dial") ? b.ohms + " Ω" : "—"}</b>
            </div>
            <div className="slider">
              <button
                data-rank="2"
                aria-label="Less resistance"
                disabled={!b.parts.includes("dial") || !b.ohms}
                onClick={() => turn(-5)}
              >
                <Minus />
              </button>
              <div>
                <i
                  style={{
                    width:
                      (b.parts.includes("dial") ? (b.ohms / 30) * 100 : 0) +
                      "%",
                  }}
                />
              </div>
              <button
                data-rank="2.1"
                aria-label="More resistance"
                disabled={!b.parts.includes("dial") || b.ohms >= 30}
                onClick={() => turn(5)}
              >
                <Plus />
              </button>
            </div>
            <button data-rank="4" className="wire" onClick={() => go("Wiring")}>
              <Cable />
              Edit wiring
            </button>
            <button data-rank="7" onClick={() => go("Inspect parts")}>
              <MousePointer2 />
              Inspect parts
            </button>
          </aside>
        </div>
        <footer>
          <Keyboard />
          <div>
            <b>
              {active ? "Scanning · " + delay / 1000 + " s" : "One-switch mode"}
            </b>
            <p>
              Press <kbd>Space</kbd>{" "}
              {active ? "to choose the outlined action" : "to start scanning"}
            </p>
          </div>
          <span role="status">
            {notice ||
              (!online
                ? "Offline · local session"
                : m.total
                  ? f(m.watts) + " W total · " + f(m.total) + " A"
                  : "Select a component to place it")}
          </span>
          {scanBtn}
        </footer>
      </main>
      {modal && (
        <div
          className="shade"
          onClick={(e) => {
            if (e.target === e.currentTarget) go();
          }}
        >
          <motion.section
            initial={still ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={modal}
            className="sheet"
          >
            <div className="title">
              <h2>{modal}</h2>
              {icon("Close", X, () => go())}
            </div>
            {modal.startsWith("Place ") && (
              <>
                <p>
                  Choose a socket. A and B are parallel rows. Parts on the same
                  row are in series. Replacing a part disconnects its row.
                </p>
                {ports.map((p, i) => (
                  <button
                    key={p}
                    data-rank={b.parts[i] ? 4 : 1}
                    onClick={() => place(i)}
                  >
                    {slot(i)} <ChevronRight />
                  </button>
                ))}
              </>
            )}
            {modal === "Choose a part" && parts(true)}
            {modal === "Inspect parts" &&
              labels.map((p, i) => (
                <button key={p} data-rank="1" onClick={() => pick(i)}>
                  {slot(i)}
                  <ChevronRight />
                </button>
              ))}
            {modal === "Inspect" && source && (
              <>
                <h3>{slot(sel)}</h3>
                <p>
                  {sel < 6
                    ? names[source] +
                      " · " +
                      f(resistance(source, b)) +
                      " Ω · " +
                      f(cur) +
                      " A · " +
                      f(drop) +
                      " V"
                    : sel === 6
                      ? "Supply voltage · " + b.volts + " V"
                      : "Common return switch"}
                </p>
                {source === "fan" && (
                  <p>
                    Illustrative rotor speed ·{" "}
                    {Math.round((cur * 21 * 60) / (2 * Math.PI))} rpm
                  </p>
                )}
                {source === "cap" && (
                  <p>
                    Ideal fully charged capacitor. Steady DC current is zero.
                  </p>
                )}
                {sel === 7 && (
                  <button data-rank="1" onClick={flip}>
                    Toggle switch
                  </button>
                )}
                <button
                  data-rank="2"
                  onClick={() => {
                    setMode(0);
                    go();
                  }}
                >
                  Read voltage
                </button>
                {sel < 6 && (
                  <button onClick={() => go("Choose a part")}>
                    Replace part
                  </button>
                )}
                <button
                  onClick={() =>
                    change((c) => {
                      if (sel < 6) {
                        c.parts[sel] = null;
                        c.links[Math.floor(sel / 3)].fill(false);
                      } else if (sel === 6) c.cell = false;
                      else {
                        c.sw = false;
                        c.on = false;
                      }
                    })
                  }
                >
                  <Trash2 />
                  Remove
                </button>
              </>
            )}
            {modal === "Probe location" &&
              targets.map((t, i) => (
                <button
                  key={t}
                  data-rank="1"
                  disabled={i >= 3 && !b.parts[i - 3]}
                  onClick={() => {
                    read(i);
                    go();
                  }}
                >
                  {i >= 3 ? slot(i - 3) : t}
                  {probe === i && <Check />}
                </button>
              ))}
            {modal === "Wiring" && (
              <>
                <p>
                  Each wire joins two terminals. The battery feeds both rows
                  through a common return switch.
                </p>
                {m.rows.map((row, n) => (
                  <div key={n}>
                    <h3>
                      Branch {n ? "B" : "A"} · {f(row.amps)} A
                    </h3>
                    {!row.ids.length ? (
                      <p>Place a component in this row first.</p>
                    ) : (
                      [...row.ids, 7].map((to, k) => (
                        <button
                          key={k}
                          data-rank="1"
                          onClick={() =>
                            change((c) => {
                              c.links[n][k] = !c.links[n][k];
                            })
                          }
                        >
                          {b.links[n][k] ? "Disconnect" : "Connect"}{" "}
                          {k ? labels[row.ids[k - 1]] : "Battery"} →{" "}
                          {labels[to]}
                        </button>
                      ))
                    )}
                  </div>
                ))}
                <button onClick={connect}>Connect wires</button>
              </>
            )}
            {modal === "Bench menu" && (
              <>
                <button data-rank="1" onClick={() => go()}>
                  Resume
                </button>
                <button onClick={() => reset(initial())}>
                  Starter circuit
                </button>
                <button onClick={() => location.assign("/?classic")}>
                  Classic lab · 3 guided experiments
                </button>
              </>
            )}
            {modal === "New circuit" && (
              <>
                <p>
                  Start a fresh board. Saved lesson progress stays on this
                  browser.
                </p>
                <button data-rank="1" onClick={() => reset(blank())}>
                  Empty board
                </button>
                <button onClick={() => reset(initial())}>
                  Starter circuit
                </button>
                <button onClick={() => reset(sample(["lamp", "lamp"], true))}>
                  Series bulbs
                </button>
                <button
                  onClick={() =>
                    reset(sample(["fan", null, null, "motor"], true))
                  }
                >
                  Parallel motors
                </button>
              </>
            )}
            {modal === "Academy" && (
              <>
                <p>
                  15 experiments ·{" "}
                  {Array.from(done).filter((x) => x < 15).length} completed
                </p>
                {lessons.map((t, i) => (
                  <button
                    key={i}
                    data-rank="1"
                    onClick={() => reset(t.board, i)}
                  >
                    {i + 1}. {t.title}{" "}
                    {done.has(i) ? <Check /> : <ChevronRight />}
                  </button>
                ))}
              </>
            )}
            {modal === "Progress" && (
              <>
                <p>
                  First solutions per attempt, saved on this browser. Clear
                  before sharing a device.
                </p>
                {["Fundamentals", "Components", "Circuit design"].map(
                  (s, i) => {
                    const n = lessons
                      .slice(i * 5, i * 5 + 5)
                      .filter((_, k) => done.has(i * 5 + k)).length;
                    return (
                      <div key={s}>
                        <h3>
                          {s} · {n}/5
                        </h3>
                        <progress max="5" value={n} />
                      </div>
                    );
                  },
                )}
                <h3>Recent solutions</h3>
                {!history.length && (
                  <p>Solve an Academy challenge to start your log.</p>
                )}
                {history.slice(0, 10).map((h, i) => (
                  <p key={i}>
                    {h.at} · {lessons[h.id]?.title || "Assignment"} · {h.count}{" "}
                    changes · {f(h.amps)} A
                  </p>
                ))}
                <button data-rank="1" onClick={() => go("Academy")}>
                  Open Academy
                </button>
                <button onClick={() => go("Clear progress?")}>
                  Clear progress
                </button>
              </>
            )}
            {modal === "Clear progress?" && (
              <button
                data-rank="1"
                onClick={() => {
                  store([]);
                  go("Progress");
                }}
              >
                Confirm clear
              </button>
            )}
            {modal === "Teacher studio" && (
              <>
                <p>
                  Create a target for a student. Select a voltage, load and
                  resistance, then share the link or code. No student data is
                  sent.
                </p>
                <button data-rank="1" onClick={() => voltage((v % 12) + 3)}>
                  Supply · {v} V
                </button>
                <button data-rank="2" onClick={() => device((load + 1) % 5)}>
                  Load · {["Fan", "Bulb", "Motor", "Buzzer", "LED"][load]}
                </button>
                <button data-rank="3" onClick={() => adjust((ohms + 5) % 35)}>
                  Series resistance · {ohms} Ω
                </button>
                <h3>{code}</h3>
                <p>{assignment(code)?.task}</p>
                <button
                  data-rank="4"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(link);
                      say("Link copied");
                    } catch {
                      say(link);
                    }
                  }}
                >
                  Copy challenge link
                </button>
                <button data-rank="5" onClick={() => teach(code)}>
                  Start challenge
                </button>
                <input
                  aria-label="Challenge code"
                  placeholder="Enter a challenge code"
                  value={draft}
                  onChange={(e) => edit(e.target.value)}
                />
                <button onClick={() => teach(draft)}>Load code</button>
              </>
            )}
            {modal === "Voice commands" && (
              <>
                <p>
                  Optional English speech recognition. Your browser may send
                  audio to its speech service. Only activate if you agree. One
                  command per press.
                </p>
                <p>
                  Say “switch”, “connect wires”, “more resistance”, “less
                  resistance” or “X-ray”.
                </p>
                <button
                  data-rank="1"
                  onClick={() =>
                    listening ? speech.current?.abort() : voice()
                  }
                >
                  {listening
                    ? "Stop listening"
                    : "Enable microphone for one command"}
                </button>
              </>
            )}
            {modal === "Accessibility" && (
              <>
                <button
                  data-rank="1"
                  onClick={() =>
                    time(
                      (
                        {
                          1600: 2400,
                          2400: 4000,
                          4000: 900,
                          900: 1600,
                        } as Record<number, number>
                      )[delay],
                    )
                  }
                >
                  Scan interval · {delay / 1000} s
                </button>
                <button data-rank="2" onClick={() => reduce(!still)}>
                  Reduced motion · {still ? "On" : "Off"}
                </button>
                <button data-rank="3" onClick={() => invert(!contrast)}>
                  High contrast · {contrast ? "On" : "Off"}
                </button>
                <button data-rank="4" onClick={() => audio(!sound)}>
                  Sound · {sound ? "On" : "Off"}
                </button>
                <button onClick={() => go("Voice commands")}>
                  Voice commands
                </button>
                <p>
                  Settings last until reload. All tasks can be completed with
                  sound off.
                </p>
              </>
            )}
            {modal === "Measurement history" && <Trace boards={[...past, b]} />}
            {modal === "Guide" && (
              <>
                <h3>One switch is enough</h3>
                <p>
                  Press Space once to scan. Press again to select the outlined
                  control. Escape pauses. Tab and Enter work too. Adjust timing
                  in Accessibility.
                </p>
                <h3>Build a fan</h3>
                <p>
                  Choose New circuit, then Empty board. Add a battery, a fan in
                  A1 and a rheostat in A2. Connect wires installs the common
                  switch. Close it and lower resistance.
                </p>
                <h3>Read the model</h3>
                <p>
                  Select a part to probe it. Branch A is the back row. Use Plot
                  on the meter to compare recent circuit changes. Current dots
                  show conventional flow. Fan speed, LED and buzzer use
                  illustrative resistive models. A capacitor represents steady
                  DC only. The Ω display at supply shows the effective load
                  while running.
                </p>
                <button data-rank="1" onClick={() => go("Academy")}>
                  Explore lessons
                </button>
              </>
            )}
            {notice && <p role="status">{notice}</p>}
            <button data-rank="11" onClick={() => go()}>
              <ChevronLeft />
              Back to bench
            </button>
            {active && scanBtn}
          </motion.section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  new URLSearchParams(location.search).has("classic") ? (
    <Suspense>
      <Classic />
    </Suspense>
  ) : (
    <App />
  ),
);
if (import.meta.env.PROD)
  navigator.serviceWorker?.register("/sw.js").catch(() => {});
