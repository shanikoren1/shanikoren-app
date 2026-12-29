"use client";

import { useEffect, useRef, useState } from "react";
import { CONNECT_LAYERS } from "../../lib/connectQuestions";
import { CLEAR_YES } from "../../lib/decide";
import { SITE } from "../../lib/config";
import { PATHS } from "../../lib/paths";

/* The picture in each scene. Scrolling plays it, on a phone exactly as on a computer,
   and the visitor's own tap or drag always wins over the scroll. */

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));

/** Rests at both ends, so a picture settles between two steps of the scroll. */
const ease = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
const QUIET = "(prefers-reduced-motion: reduce)";

/** How far the visitor has scrolled through this scene while it is pinned, 0 to 1,
    and whether they asked for less motion (then pictures change in whole steps). */
function useRun() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState({ go: 0, quiet: false });
  useEffect(() => {
    const scene = ref.current!.closest<HTMLElement>("[data-scene]")!;
    const read = () => setRun({ go: parseFloat(scene.style.getPropertyValue("--go")) || 0, quiet: matchMedia(QUIET).matches });
    read();
    scene.addEventListener("run", read);
    return () => scene.removeEventListener("run", read);
  }, []);
  return [ref, run.go, run.quiet] as const;
}

/* ---- Communicate: every bit of scroll throws a card and opens a deeper one ---- */

// Walks through the three layers, so the questions open up like they do in the game.
const QUESTIONS = Array.from({ length: 9 }, (_, i) => {
  const layer = CONNECT_LAYERS[i % CONNECT_LAYERS.length];
  return { layer: layer.title, text: layer.questions[Math.floor(i / CONNECT_LAYERS.length) * 2] };
});

export function ConnectDemo() {
  const [ref, go, quiet] = useRun();
  const [taps, setTaps] = useState(0);
  const [drag, setDrag] = useState<number | null>(null);
  const [thrown, setThrown] = useState<Record<number, number>>({});
  const from = useRef<number | null>(null);
  const moved = useRef(false);
  const at = clamp(go / 0.94) * 4;
  const now = Math.floor(at + 0.001) + taps;
  // The top card leaves with the scroll itself. Under a finger it follows the finger.
  const away = drag !== null ? clamp(Math.abs(drag) / 320) : quiet ? 0 : ease((at + 0.001 - Math.floor(at + 0.001) - 0.3) / 0.7);
  const side = (n: number) => (drag && n === now ? Math.sign(drag) : thrown[n] ?? (n % 2 ? 1 : -1));
  const next = (dir?: number) => { if (dir) setThrown((t) => ({ ...t, [now]: dir })); setTaps((t) => t + 1); };
  const place = (d: number) => {
    const n = now + d, s = side(n);
    if (d < 0) return { transform: `translate(${s * 130}%, -34%) rotate(${s * 24}deg)`, opacity: 0 };
    if (d === 0) return { transform: `translate(${s * away * 130}%, ${away * -34}%) rotate(${s * away * 24}deg)`, opacity: clamp((1 - away) * 4) };
    const k = d - away;
    return { transform: `rotate(${k <= 1 ? k * -4 : -4 + (k - 1) * 9}deg) translateY(${k * 6}px) scale(${1 - Math.max(0, k - 1) * 0.02})` };
  };
  return (
    <div ref={ref} className="demo">
      <button type="button" className="pile" data-held={drag !== null} aria-label={`${QUESTIONS[now % 9].text} Tap or swipe for another question.`}
        onClick={() => { if (!moved.current) next(); moved.current = false; }}
        onPointerDown={(e) => { from.current = e.clientX; moved.current = false; }}
        onPointerMove={(e) => {
          if (from.current === null) return;
          const dx = e.clientX - from.current;
          if (!moved.current && Math.abs(dx) < 8) return;
          if (!moved.current) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
          setDrag(dx);
        }}
        onPointerUp={(e) => { if (moved.current && from.current !== null) { const dx = e.clientX - from.current; if (Math.abs(dx) > 50) next(Math.sign(dx)); } from.current = null; setDrag(null); }}
        onPointerCancel={() => { from.current = null; moved.current = false; setDrag(null); }}>
        {[-1, 0, 1, 2].filter((d) => now + d >= 0).map((d) => {
          const q = QUESTIONS[(now + d) % 9];
          return (
            <span key={now + d} className="card" data-at={d} data-next={d === 1 && away > 0.05} style={place(d)}>
              <small>{q.layer}<i aria-hidden="true">Swipe me</i></small>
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
  const [ref, go, quiet] = useRun();
  const [extra, setExtra] = useState(0);
  const holding = useRef(false);
  const last = DAYS - 1;
  const base = clamp(go / 0.9);
  const raw = clamp(base + extra / last);
  const day = 1 + Math.floor(raw * last + 0.001);
  const t = quiet ? (day - 1) / last : raw;
  const done = day === DAYS;
  const [x, y] = onTrail(t);
  const swing = quiet || done ? 0 : Math.sin(t * last * Math.PI) * 16;
  // Touch the mountain and the hiker comes to the nearest step.
  const come = (e: React.PointerEvent<SVGElement>) => {
    const svg = e.currentTarget.ownerSVGElement!, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    const near = STEPS.map(([sx, sy], i) => [Math.hypot(sx - p.x, sy - p.y), i]).sort((a, b) => a[0] - b[0])[0][1];
    setExtra(near - base * last);
  };
  return (
    <div ref={ref} className="demo hill" style={{ "--day": t } as React.CSSProperties}>
      <div className="hill-say">
        <p><strong>Day {day}</strong>{done ? "You made it up." : `of ${DAYS}`}</p>
        <button type="button" onClick={() => setExtra(done ? 0 : day - base * last)} disabled={done && extra === 0}>{done ? "At the top" : "I showed up"}</button>
      </div>
      <svg viewBox="0 0 400 310" preserveAspectRatio="xMidYMax meet" role="img" aria-label={`Day ${day} of ${DAYS} on the way up the mountain`}>
        <circle className="hill-sun" cx="300" cy="78" r="38" />
        <path className="cloud" d="M296 34 q4 -18 22 -14 q10 -18 28 -6 q20 -4 20 14 q14 2 12 14 H290 q-8 -6 6 -8Z" />
        <path className="cloud low" d="M20 168 q4 -16 20 -12 q10 -16 26 -4 q18 -2 18 12 q12 2 10 12 H14 q-6 -6 6 -8Z" />
        <path className="hills" d="M-900 312 L-620 268 -430 288 -250 240 -90 282 40 256 180 300 330 252 470 284 620 236 800 286 1000 250 1300 312V620H-900Z" fill="var(--hills)" />
        <g className="mount" onPointerDown={(e) => { holding.current = true; come(e); }} onPointerMove={(e) => { if (holding.current) come(e); }}
          onPointerUp={() => { holding.current = false; }} onPointerLeave={() => { holding.current = false; }} onPointerCancel={() => { holding.current = false; }}>
          <path d="M0 312 L70 250 L118 262 L196 96 L214 52 L240 92 L262 104 L330 226 L362 214 L400 312Z" fill="var(--peak-a)" />
          <path d="M214 52 L240 92 L262 104 L330 226 L362 214 L400 312 H250 L226 214 L240 150Z" fill="var(--peak-b)" />
          <path d="M196 96 L214 52 L240 92 L228 108 L216 98 L206 114Z" fill="var(--cream)" />
          {STEPS.map(([sx, sy], i) => <circle key={i} className="foot" cx={sx} cy={sy} r={i < day ? 4.6 : 3} fill={i < day ? "var(--glow)" : "var(--foot)"} />)}
        </g>
        <g className="top-flag" data-up={done}><path d="M214 54 V20" stroke="var(--cream)" strokeWidth="3" /><path d="M214 20 L238 28.5 L214 37Z" fill="#C9483F" /></g>
        <g className="hiker" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <path d="M-1 -4 V8" style={{ transform: `rotate(${18 + swing}deg)` }} stroke="var(--cream)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M1 -4 V8" style={{ transform: `rotate(${-18 - swing}deg)` }} stroke="var(--cream)" strokeWidth="3.6" strokeLinecap="round" />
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
  const exact = mine ?? 18 + clamp(go / 0.85) * 74;
  const v = Math.round(exact);
  const yes = v >= CLEAR_YES;
  const at = (clientY: number) => { const r = wall.current!.getBoundingClientRect(); return ((r.bottom - clientY) / r.height) * 100; };
  const KEYS: Record<string, number> = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 15, PageDown: -15, Home: -100, End: 100 };
  return (
    <div ref={ref} className="demo wish" data-yes={yes} style={{ "--v": exact.toFixed(2) } as React.CSSProperties}>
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
  const [ref, go, quiet] = useRun();
  // What the visitor did by hand: 0 put back, -1 or 1 thrown to that side.
  const [mine, setMine] = useState<Record<number, number>>({});
  const [held, setHeld] = useState<{ i: number; dx: number } | null>(null);
  const grip = useRef<{ i: number; x: number; scale: number; moved: boolean } | null>(null);
  const handed = clamp((go - 0.03) / 0.85) * TASKS.length;
  // How far out each slab is, 0 to 1. The top one leaves first, right along with the scroll.
  const out = TASKS.map((_, i) => {
    if (mine[i] !== undefined) return Math.abs(mine[i]);
    const p = handed - (TASKS.length - 1 - i);
    return quiet ? +(p >= 0.99) : ease((p - 0.1) / 0.8);
  });
  const free = out.reduce((a, b) => a + b, 0);
  const left = TASKS.length - free;
  const landed = PATHS.map((_, k) => ease(free - (k * 2 + 1)));
  const stones = landed.filter((p) => p > 0.85).length;
  const side = (i: number) => mine[i] || (i % 2 ? 1 : -1);
  // What is left settles down to the floor.
  const slot = (i: number) => out.slice(0, i).reduce((sum, p) => sum + 1 - p, 0);
  const send = (i: number, dir: number) => setMine((m) => ({ ...m, [i]: dir }));

  return (
    <div ref={ref} className="demo room">
      <p className="verdict" aria-live="polite">
        {free < 0.5 ? "This is a full day. Flick a task away, or keep scrolling."
          : left < 0.2 ? "Now there is room for what matters. Tap a stone to open it."
          : stones === 0 ? "One less thing to carry."
          : `Now there is room for ${["better communication", "good habits too", "good habits too"][stones - 1]}.`}
      </p>
      <svg viewBox="0 0 400 392" role="group" aria-label={`Your day: ${Math.round(left)} kinds of busywork, ${stones} of the three important things`}>
        <path className="day" d="M22 14V346Q22 380 56 380H344Q378 380 378 346V14" />
        {TASKS.map((t, i) => {
          const gone = out[i] > 0.6, dx = held?.i === i ? held.dx : 0;
          return (
            <g key={t} className="slab" data-held={held?.i === i} role="button" tabIndex={gone ? -1 : 0} aria-label={`Hand over: ${t}`} aria-hidden={gone}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); send(i, i % 2 ? 1 : -1); } }}
              onPointerDown={(e) => { grip.current = { i, x: e.clientX, scale: e.currentTarget.ownerSVGElement!.getScreenCTM()!.a, moved: false }; }}
              onPointerMove={(e) => {
                const g = grip.current;
                if (!g || g.i !== i) return;
                const d = e.clientX - g.x;
                if (!g.moved && Math.abs(d) < 8) return;
                if (!g.moved) { g.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
                setHeld({ i, dx: d / g.scale });
              }}
              onPointerUp={(e) => {
                const g = grip.current; grip.current = null; setHeld(null);
                if (!g || g.i !== i) return;
                const d = e.clientX - g.x;
                if (!g.moved) send(i, i % 2 ? 1 : -1); else if (Math.abs(d) > 40) send(i, Math.sign(d));
              }}
              onPointerCancel={() => { grip.current = null; setHeld(null); }}
              style={{ transform: `translate(${side(i) * out[i] * 460 + dx}px, ${FLOOR - (slot(i) + 1) * LAYER - out[i] * 90}px) rotate(${side(i) * out[i] * 16 + dx / 24}deg)`, opacity: clamp((1 - out[i]) * 3), pointerEvents: gone ? "none" : undefined }}>
              <path d={SLABS[i % 2]} fill={TONES[i % 3]} />
              <text x="200" y="31" textAnchor="middle">{t}</text>
            </g>
          );
        })}
        {PATHS.map((p, k) => {
          const here = landed[k] > 0.85, rest = FLOOR - left * LAYER - (k + 1) * STONE;
          return (
            <g key={p.id} className="stone" data-here={here} style={{ transform: `translate(0px, ${rest - 90 * (1 - landed[k])}px)`, opacity: clamp(landed[k] * 2.5 - 0.4), pointerEvents: here ? undefined : "none" }}>
              <a href={p.href} aria-label={p.label} tabIndex={here ? 0 : -1} aria-hidden={!here}>
                <path d={STONES[k]} fill={p.color} />
                <text x="196" y="60" textAnchor="middle">{["Communication", "Good habits", "Decisions"][k]}</text>
              </a>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---- Meet Shani: she builds the bridge under her own feet, and AI waits on the other side ---- */

const EDGE = [112, 488], PLANKS = 17;
/** The height of the deck at x: flat on the cliffs, a gentle sag in between. */
const deck = (x: number) => { const u = clamp((x - EDGE[0]) / (EDGE[1] - EDGE[0])); return 178 + 88 * u * (1 - u); };
const START = 66, MEET = 474;
const rope = (top: number, sag: number) => `M${EDGE[0]} ${top} Q300 ${top + sag * 2} ${EDGE[1]} ${top}`;

export function BridgeDemo() {
  const [ref, go, quiet] = useRun();
  const [extra, setExtra] = useState(0);
  const holding = useRef(false);
  const base = clamp((go - 0.04) / 0.82);
  const raw = clamp(base + extra);
  const t = quiet ? Math.round(raw * 8) / 8 : raw;
  const x = START + t * (MEET - START), y = deck(x);
  const met = t > 0.98;
  const swing = quiet || met ? 0 : Math.sin(x / 11) * 18;
  const built = clamp((x + 60 - EDGE[0]) / (EDGE[1] - EDGE[0]));
  const come = (e: React.PointerEvent<SVGElement>) => {
    const at = new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.ownerSVGElement!.getScreenCTM()!.inverse()).x;
    setExtra(clamp((at - START) / (MEET - START)) - base);
  };
  return (
    <div ref={ref} className="demo span" data-met={met}>
      <p className="span-say" aria-live="polite">{met ? "This is where I work." : t < 0.12 ? "Walk me over to AI. Drag or scroll." : "One plank at a time."}</p>
      <svg viewBox="-14 40 628 250" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Shani walks from people to AI, and the bridge builds itself under her feet">
        <path d="M-1500 300 L-900 236 -500 262 -120 214 120 262 300 226 470 258 720 210 1100 258 1600 226 2100 300V1100H-1500Z" fill="var(--two)" opacity=".55" />
        <path d="M-1500 178 H112 L104 214 118 250 96 300 V1100 H-1500Z" fill="var(--one)" />
        <path d="M2100 178 H488 L498 210 482 254 506 300 V1100 H2100Z" fill="var(--deep)" />
        <text x="54" y="246" textAnchor="middle" fill="var(--ink)">People</text>
        <text x="552" y="246" textAnchor="middle" fill="var(--cream)">AI</text>

        <g fill="none" stroke="var(--ink)" strokeLinecap="round">
          <path d="M112 180V86M488 180V86" strokeWidth="6" />
          <path className="rope" pathLength={1} strokeWidth="3" d={rope(90, 47)} style={{ strokeDashoffset: 1 - built }} />
        </g>
        {Array.from({ length: PLANKS }, (_, i) => {
          const px = EDGE[0] + ((i + 0.5) / PLANKS) * (EDGE[1] - EDGE[0]);
          const down = quiet ? +(x + 40 > px) : ease((x + 92 - px) / 62);
          const u = (px - EDGE[0]) / (EDGE[1] - EDGE[0]);
          return (
            <g key={i} style={{ transform: `translate(${px}px, ${deck(px) - (1 - down) * 80}px) rotate(${(1 - down) * (i % 2 ? 50 : -50)}deg)`, opacity: clamp(down * 2) }}>
              <path d={`M0 0V${-(deck(px) - 90 - 188 * u * (1 - u)) * down}`} stroke="var(--ink)" strokeWidth="1.6" />
              <rect x="-10" y="0" width="20" height="8" rx="2.5" fill="var(--ink)" />
            </g>
          );
        })}

        {/* Two friends see her off */}
        {[[18, "var(--two)"], [-26, "var(--three)"]].map(([fx, c]) => (
          <g key={fx} transform={`translate(${fx} 178) scale(2.2)`} className={(fx as number) < 0 ? "friend far-friend" : "friend"}>
            <path d="M-3 -6 V-1 M3 -6 V-1" stroke="var(--ink)" strokeWidth="3.4" strokeLinecap="round" />
            <rect x="-6" y="-21" width="12" height="17" rx="5.5" fill={c as string} /><circle cy="-27" r="6" fill="var(--ink)" />
            <path className="wave" d="M5 -17 L12 -26" stroke={c as string} strokeWidth="3.4" strokeLinecap="round" />
          </g>
        ))}

        <g className="glow" style={{ opacity: 0.25 + t * 0.75 }}><circle cx="540" cy="132" r={42 + t * 30} fill="var(--glow)" opacity=".55" /></g>
        <g transform="translate(-189 -62) scale(1.35)"><g className="bot">
          <path d="M540 116V106" stroke="var(--ink)" strokeWidth="3" /><circle className="bulb" cx="540" cy="103" r="5" fill="var(--one)" />
          <rect x="520" y="115" width="40" height="32" rx="12" fill="var(--ink)" />
          <g className="eyes" fill="var(--glow)">{met ? <path d="M528 132q4 -6 8 0M544 132q4 -6 8 0" fill="none" stroke="var(--glow)" strokeWidth="3" strokeLinecap="round" /> : <><circle cx={531 - (1 - t) * 3} cy="131" r="3.6" /><circle cx={547 - (1 - t) * 3} cy="131" r="3.6" /></>}</g>
          <rect x="526" y="150" width="28" height="22" rx="8" fill="var(--ink)" /><path d="M533 172V178M547 172V178" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
          <path className="arm" d="M527 156 L514 162" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
        </g></g>
        <g className="burst" stroke="var(--one)" strokeWidth="4" strokeLinecap="round"><path d="M500 72V54M482 80L470 66M518 78L529 63" /></g>

        <g className="walker" style={{ transform: `translate(${x}px, ${y}px) scale(2.4)` }}>
          <path d="M-2 -9 V-1" style={{ transform: `rotate(${swing}deg)` }} stroke="var(--ink)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M2 -9 V-1" style={{ transform: `rotate(${-swing}deg)` }} stroke="var(--ink)" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M-7 -31 Q-9 -42 0 -42 Q9 -42 8 -31 L9 -21 Q0 -17 -9 -21Z" fill="var(--night)" />
          <rect x="-6" y="-24" width="12" height="17" rx="5.5" fill="var(--one-deep)" />
          <circle cx="1.5" cy="-32" r="5.6" fill="#F0C3A2" /><path d="M-5 -33 Q-3 -40 3 -39.5 Q7 -39 7.5 -34 Q2 -34 -1 -37 Q-2 -34 -5 -33Z" fill="var(--night)" />
          <path className="reach" d="M4 -19 L11 -15" stroke="var(--one-deep)" strokeWidth="3.4" strokeLinecap="round" />
        </g>
        <rect className="touch" x="-60" y="30" width="720" height="260" fill="transparent"
          onPointerDown={(e) => { holding.current = true; if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId); come(e); }} onPointerMove={(e) => { if (holding.current) come(e); }}
          onPointerUp={() => { holding.current = false; }} onPointerCancel={() => { holding.current = false; }} />
      </svg>
    </div>
  );
}
