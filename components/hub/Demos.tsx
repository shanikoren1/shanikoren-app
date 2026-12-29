"use client";

import { useEffect, useRef, useState } from "react";
import { CONNECT_LAYERS } from "../../lib/connectQuestions";
import { CLEAR_YES } from "../../lib/decide";
import { SITE } from "../../lib/config";
import { PATHS } from "../../lib/paths";

/* The picture in each scene. Scrolling plays it, on a phone exactly as on a computer,
   and the visitor's own tap or drag always wins over the scroll. */

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/** How far the visitor has scrolled through this scene while it is pinned, 0 to 1. */
function useRun() {
  const ref = useRef<HTMLDivElement>(null);
  const [go, setGo] = useState(0);
  useEffect(() => {
    const scene = ref.current!.closest<HTMLElement>("[data-scene]")!;
    const read = () => setGo(Math.round((parseFloat(scene.style.getPropertyValue("--go")) || 0) * 100) / 100);
    read();
    scene.addEventListener("run", read);
    return () => scene.removeEventListener("run", read);
  }, []);
  return [ref, go] as const;
}

/* ---- Communicate: every bit of scroll throws a card and opens a deeper one ---- */

// Walks through the three layers, so the questions open up like they do in the game.
const QUESTIONS = Array.from({ length: 9 }, (_, i) => {
  const layer = CONNECT_LAYERS[i % CONNECT_LAYERS.length];
  return { layer: layer.title, text: layer.questions[Math.floor(i / CONNECT_LAYERS.length) * 2] };
});

export function ConnectDemo() {
  const [ref, go] = useRun();
  const [taps, setTaps] = useState(0);
  const now = Math.floor(clamp(go / 0.92) * 4.99) + taps;
  const from = useRef<number | null>(null);
  return (
    <div ref={ref} className="demo">
      <button type="button" className="pile" aria-label={`${QUESTIONS[now % 9].text} Tap for another question.`}
        onClick={() => setTaps((t) => t + 1)}
        onTouchStart={(e) => { from.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (from.current !== null && Math.abs(e.changedTouches[0].clientX - from.current) > 45) setTaps((t) => t + 1); from.current = null; }}>
        {[-1, 0, 1, 2].filter((d) => now + d >= 0).map((d) => {
          const q = QUESTIONS[(now + d) % 9];
          return (
            <span key={now + d} className="card" data-at={d} data-odd={(now + d) % 2 === 1}>
              <small>{q.layer}</small>
              <b>{q.text}</b>
            </span>
          );
        })}
      </button>
    </div>
  );
}

/* ---- Build habits: the scroll is the climb, one day per step ---- */

const DAYS = SITE.sprintWeeks * 7;
export const TRAIL: [number, number][] = [[22, 301], [172, 274], [142, 236], [216, 200], [172, 162], [224, 128], [214, 64]];

/** The point a given share of the way up the trail. */
export function onTrail(t: number): [number, number] {
  const legs = TRAIL.slice(1).map((p, i) => Math.hypot(p[0] - TRAIL[i][0], p[1] - TRAIL[i][1]));
  let left = t * legs.reduce((a, b) => a + b, 0);
  for (let i = 0; i < legs.length; i++) {
    if (left <= legs[i] || i === legs.length - 1) {
      const k = Math.min(1, left / legs[i]);
      return [0, 1].map((a) => Math.round((TRAIL[i][a] + (TRAIL[i + 1][a] - TRAIL[i][a]) * k) * 10) / 10) as [number, number];
    }
    left -= legs[i];
  }
  return TRAIL[0];
}
const STEPS = Array.from({ length: DAYS }, (_, i) => onTrail(i / (DAYS - 1)));

export function HabitsDemo() {
  const [ref, go] = useRun();
  const [extra, setExtra] = useState(0);
  const day = clamp(1 + Math.floor(clamp(go / 0.9) * (DAYS - 1)) + extra, 1, DAYS);
  const done = day === DAYS;
  const [x, y] = STEPS[day - 1];
  return (
    <div ref={ref} className="demo hill" style={{ "--day": (day - 1) / (DAYS - 1) } as React.CSSProperties}>
      <div className="hill-say">
        <p><strong>Day {day}</strong>{done ? "You made it up." : `of ${DAYS}`}</p>
        <button type="button" onClick={() => setExtra(done ? 0 : extra + 1)} disabled={done && extra === 0}>{done ? "At the top" : "I showed up"}</button>
      </div>
      <svg viewBox="0 0 400 310" preserveAspectRatio="xMidYMax meet" role="img" aria-label={`Day ${day} of ${DAYS} on the way up the mountain`}>
        <circle className="hill-sun" cx="300" cy="78" r="38" />
        <path d="M-900 312 L-620 268 -430 288 -250 240 -90 282 40 256 180 300 330 252 470 284 620 236 800 286 1000 250 1300 312V620H-900Z" fill="var(--hills)" />
        <path d="M0 312 L70 250 L118 262 L196 96 L214 52 L240 92 L262 104 L330 226 L362 214 L400 312Z" fill="var(--peak-a)" />
        <path d="M214 52 L240 92 L262 104 L330 226 L362 214 L400 312 H250 L226 214 L240 150Z" fill="var(--peak-b)" />
        <path d="M196 96 L214 52 L240 92 L228 108 L216 98 L206 114Z" fill="var(--cream)" />
        {STEPS.map(([sx, sy], i) => <circle key={i} className="foot" cx={sx} cy={sy} r={i < day ? 4.6 : 3} fill={i < day ? "var(--glow)" : "var(--foot)"} />)}
        <g className="top-flag" data-up={done}><path d="M214 54 V20" stroke="var(--cream)" strokeWidth="3" /><path d="M214 20 L238 28.5 L214 37Z" fill="#C9483F" /></g>
        <g className="hiker" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <path d="M-3 -2 L-6 8 M2 -2 L6 8" stroke="var(--cream)" strokeWidth="3.6" strokeLinecap="round" />
          <rect x="-6" y="-17" width="11" height="17" rx="5" fill="var(--two)" /><rect x="-10.5" y="-15" width="6.5" height="11" rx="3" fill="var(--one)" />
          <circle cx="1" cy="-22.5" r="5.8" fill="var(--cream)" />
        </g>
      </svg>
    </div>
  );
}

/* ---- Decide: the scroll lifts the stone over the line, or drag it yourself ---- */

export function DecideDemo() {
  const [ref, go] = useRun();
  const [mine, setMine] = useState<number | null>(null);
  const wall = useRef<HTMLDivElement>(null);
  const grip = useRef<number | null>(null);
  const v = mine ?? Math.round(18 + clamp(go / 0.85) * 74);
  const yes = v >= CLEAR_YES;
  const at = (clientY: number) => { const r = wall.current!.getBoundingClientRect(); return ((r.bottom - clientY) / r.height) * 100; };
  const KEYS: Record<string, number> = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 15, PageDown: -15, Home: -100, End: 100 };
  return (
    <div ref={ref} className="demo wish" data-yes={yes} style={{ "--v": v } as React.CSSProperties}>
      <div className="wish-wall" ref={wall}>
        <div className="tide" />
        <div className="line" style={{ bottom: `${CLEAR_YES}%` }}><span>Clear yes</span></div>
        <p className="wish-say"><span>Think of something you are deciding. How much do you want it?</span><strong>{yes ? "That is a clear yes." : "Not a clear yes? Then it is a no."}</strong></p>
        <div className="wish-stone" role="slider" tabIndex={0} aria-label="How much do you want it?" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-orientation="vertical"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); grip.current = v - at(e.clientY); }}
          onPointerMove={(e) => { if (grip.current !== null) setMine(Math.round(clamp(at(e.clientY) + grip.current, 0, 100))); }}
          onPointerUp={() => { grip.current = null; }} onPointerCancel={() => { grip.current = null; }}
          onKeyDown={(e) => { if (e.key in KEYS) { e.preventDefault(); setMine(clamp(v + KEYS[e.key], 0, 100)); } }}>
          <svg viewBox="0 0 110 92" aria-hidden="true"><path d="M10 62 Q0 34 20 16 Q42 -2 72 4 Q104 12 108 44 Q110 78 82 88 Q30 98 10 62Z" /></svg>
          <b>{v}</b>
        </div>
      </div>
    </div>
  );
}

/* ---- Hand the busywork to AI, and the three stones get their place ---- */

const TASKS = ["Copying data", "Weekly reports", "Repeat questions", "Meeting notes", "Chasing updates", "Sorting email"];
const FLOOR = 372, LAYER = 48, STONE = 96;
const SLABS = [
  "M50 24 Q48 3 78 4 Q200 -3 326 3 Q352 5 351 24 Q350 45 322 44 Q190 48 76 44 Q50 44 50 24Z",
  "M46 22 Q50 2 82 3 Q210 1 318 4 Q354 6 354 26 Q352 46 318 44 Q200 45 80 45 Q46 44 46 22Z",
];
const TONES = ["var(--slab-1)", "var(--slab-2)", "var(--slab-3)"];
const STONES = [
  "M44 88 Q30 60 48 30 Q70 4 140 8 Q250 -4 318 14 Q352 36 344 68 Q336 92 290 94 H92 Q56 96 44 88Z",
  "M74 90 Q52 72 62 40 Q80 8 150 6 Q236 0 296 12 Q330 30 326 62 Q318 92 270 94 H120 Q88 96 74 90Z",
  "M100 92 Q82 74 92 42 Q108 10 172 6 Q240 2 280 20 Q306 40 300 68 Q290 94 246 94 H146 Q114 98 100 92Z",
];

export function RoomDemo() {
  const [ref, go] = useRun();
  const [mine, setMine] = useState<Record<number, boolean>>({});
  const handed = Math.floor(clamp((go - 0.03) / 0.85) * TASKS.length + 0.001);
  // The top slab leaves first.
  const given = TASKS.map((_, i) => mine[i] ?? i >= TASKS.length - handed);
  const free = given.filter(Boolean).length;
  const stones = Math.floor(free / 2);
  const left = TASKS.length - free;
  const toggle = (i: number) => setMine((m) => ({ ...m, [i]: !given[i] }));
  // What is left settles down to the floor.
  const slot = (i: number) => given.slice(0, i).filter((x) => !x).length;

  return (
    <div ref={ref} className="demo room">
      <p className="verdict" aria-live="polite">
        {free === 0 ? "This is a full day. Keep going, and hand it over."
          : left === 0 ? "Now there is room for what matters. Tap a stone to open it."
          : stones === 0 ? "One less thing to carry."
          : `Now there is room for ${["better communication", "good habits too"][stones - 1]}.`}
      </p>
      <svg viewBox="0 0 400 392" role="group" aria-label={`Your day: ${left} kinds of busywork, ${stones} of the three important things`}>
        <path className="day" d="M22 14V346Q22 380 56 380H344Q378 380 378 346V14" />
        {TASKS.map((t, i) => (
          <g key={t} className="slab" role="button" tabIndex={given[i] ? -1 : 0} aria-label={`Hand over: ${t}`} aria-hidden={given[i]}
            onClick={() => toggle(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); } }}
            style={given[i]
              ? { transform: `translate(${i % 2 ? 460 : -460}px, ${FLOOR - (slot(i) + 1) * LAYER - 90}px) rotate(${i % 2 ? 16 : -16}deg)`, opacity: 0, pointerEvents: "none" }
              : { transform: `translate(0px, ${FLOOR - (slot(i) + 1) * LAYER}px)` }}>
            <path d={SLABS[i % 2]} fill={TONES[i % 3]} />
            <text x="200" y="31" textAnchor="middle">{t}</text>
          </g>
        ))}
        {PATHS.map((p, k) => (
          <g key={p.id} className="stone" style={k < stones
            ? { transform: `translate(0px, ${FLOOR - left * LAYER - (k + 1) * STONE}px)` }
            : { transform: "translate(0px, -240px)", opacity: 0, pointerEvents: "none" }}>
            <a href={p.href} aria-label={p.label} tabIndex={k < stones ? 0 : -1} aria-hidden={k >= stones}>
              <path d={STONES[k]} fill={p.color} />
              <text x="196" y="60" textAnchor="middle">{["Communication", "Good habits", "Decisions"][k]}</text>
            </a>
          </g>
        ))}
      </svg>
    </div>
  );
}
