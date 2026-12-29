"use client";

import { useState } from "react";
import { CONNECT_LAYERS } from "../../lib/connectQuestions";
import { CLEAR_YES } from "../../lib/decide";
import { SITE } from "../../lib/config";
import { PATHS } from "../../lib/paths";

/* Small working pieces of each path, so visitors try it before they click through. */

// Walks through the three layers, so the questions open up like they do in the game.
const QUESTIONS = Array.from({ length: 9 }, (_, i) => {
  const layer = CONNECT_LAYERS[i % CONNECT_LAYERS.length];
  return { layer: layer.title, text: layer.questions[Math.floor(i / CONNECT_LAYERS.length) * 2] };
});

export function ConnectDemo() {
  const [i, setI] = useState(0);
  const q = QUESTIONS[i % QUESTIONS.length];
  return (
    <div className="demo deck">
      <div className="deck-cards">
        <span aria-hidden="true" /><span aria-hidden="true" />
        <div key={i} className="deck-top" aria-live="polite">
          <small>{q.layer}</small>
          <p>{q.text}</p>
        </div>
      </div>
      <button type="button" className="demo-btn" data-magnetic onClick={() => setI(i + 1)}>Ask another one</button>
    </div>
  );
}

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
  const [day, setDay] = useState(5);
  const done = day >= DAYS;
  const [x, y] = STEPS[day - 1];
  return (
    <div className="demo climb">
      <svg viewBox="0 0 400 310" role="img" aria-label={`Day ${day} of ${DAYS} on the way up the mountain`}>
        <path d="M0 310 L70 250 L118 262 L196 96 L214 52 L240 92 L262 104 L330 226 L362 214 L400 262 V310Z" fill="#2A1A14" />
        <path d="M214 52 L240 92 L262 104 L330 226 L362 214 L400 262 V310 H250 L226 214 L240 150Z" fill="#46291B" />
        <path d="M196 96 L214 52 L240 92 L228 108 L216 98 L206 114Z" fill="#FFE9CF" />
        {STEPS.map(([sx, sy], i) => (
          <circle key={i} cx={sx} cy={sy} r={i < day ? 5 : 3.5} fill={i < day ? "#FFC24D" : "#8A6A58"} />
        ))}
        <g className="climber" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <circle r="11" fill="#FF8A1F" stroke="#FFF4E0" strokeWidth="3" />
        </g>
      </svg>
      <p aria-live="polite"><strong>Day {day} of {DAYS}</strong>{done ? "You made it. This is who you are now." : "Every day you show up is one step up."}</p>
      <button type="button" className="demo-btn" data-magnetic onClick={() => setDay(done ? 1 : day + 1)}>{done ? "Climb again" : "I showed up today"}</button>
    </div>
  );
}

export function DecideDemo() {
  const [v, setV] = useState(65);
  const yes = v >= CLEAR_YES;
  return (
    <div className="demo sure" data-yes={yes}>
      <label htmlFor="sure">Think of something you are deciding. How much do you want it?</label>
      <output htmlFor="sure">{v}</output>
      <input id="sure" type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} style={{ "--v": `${v}%`, "--bar": `${CLEAR_YES}%` } as React.CSSProperties} />
      <p aria-live="polite"><strong>{yes ? "That is a clear yes." : "Then it is a clear no."}</strong></p>
      <p className="note">{CLEAR_YES} or more counts as a yes. Everything below it is a no.</p>
    </div>
  );
}

/* ---- Hand the busywork to AI, and the three stones get their place ---- */

const TASKS = [
  "Copying data",
  "Weekly reports",
  "Repeat questions",
  "Meeting notes",
  "Chasing updates",
  "Sorting email",
];
const FLOOR = 372, LAYER = 48, STONE = 96;

// One layer of gravel per task. Fixed numbers, so the server and the browser draw the same thing.
const GRAVEL = TASKS.map((_, row) =>
  Array.from({ length: 8 }, (_, i) => ({
    x: 62 + i * 39.5 + ((row * 17 + i * 11) % 9),
    y: ((row * 7 + i * 13) % 11) - 5,
    rx: 19 + ((row * 5 + i * 7) % 5),
    ry: 17 + ((row * 3 + i * 5) % 6),
    turn: (row * 41 + i * 67) % 60 - 30,
    tone: ["#6C7088", "#7F8399", "#5A5E77"][(row + i * 2) % 3],
  })),
);
const STONES = [
  "M44 88 Q30 60 48 30 Q70 4 140 8 Q250 -4 318 14 Q352 36 344 68 Q336 92 290 94 H92 Q56 96 44 88Z",
  "M74 90 Q52 72 62 40 Q80 8 150 6 Q236 0 296 12 Q330 30 326 62 Q318 92 270 94 H120 Q88 96 74 90Z",
  "M100 92 Q82 74 92 42 Q108 10 172 6 Q240 2 280 20 Q306 40 300 68 Q290 94 246 94 H146 Q114 98 100 92Z",
];

export function RoomDemo() {
  const [given, setGiven] = useState<boolean[]>(() => TASKS.map(() => false));
  const free = given.filter(Boolean).length;
  const stones = Math.floor(free / 2);
  const left = TASKS.length - free;
  const toggle = (i: number) => setGiven((g) => g.map((x, j) => (j === i ? !x : x)));

  // What is left settles down to the floor.
  const slot = (i: number) => given.slice(0, i).filter((x) => !x).length;

  return (
    <div className="demo room">
      <svg viewBox="0 0 400 392" role="group" aria-label={`Your day: ${left} kinds of busywork, ${stones} of the three important things`}>
        <path className="day" d="M22 14V346Q22 380 56 380H344Q378 380 378 346V14" />
        {GRAVEL.map((row, i) => (
          <g key={i} className="gravel" style={given[i]
            ? { transform: `translate(${i % 2 ? 420 : -420}px, ${FLOOR - 24 - slot(i) * LAYER - 60}px)`, opacity: 0 }
            : { transform: `translate(0px, ${FLOOR - 24 - slot(i) * LAYER}px)`, transitionDelay: `${slot(i) * 30}ms` }}>
            {row.map((p, k) => <ellipse key={k} cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill={p.tone} transform={`rotate(${p.turn} ${p.x} ${p.y})`} />)}
          </g>
        ))}
        {PATHS.map((p, k) => (
          <g key={p.id} className="stone" style={k < stones
            ? { transform: `translate(0px, ${FLOOR - left * LAYER - (k + 1) * STONE}px)` }
            : { transform: "translate(0px, -240px)", opacity: 0 }}>
            <a href={p.href} aria-label={p.label} tabIndex={k < stones ? 0 : -1} aria-hidden={k >= stones}>
              <path d={STONES[k]} fill={p.color} />
              <text x="196" y="60" textAnchor="middle">{["Communication", "Good habits", "Decisions"][k]}</text>
            </a>
          </g>
        ))}
      </svg>
      <p className="verdict" aria-live="polite">
        {free === 0 ? "This is a full day. Tap what AI could do for you."
          : left === 0 ? "Now there is room for what matters. Tap a stone to open it."
          : stones === 0 ? "One less. Keep going."
          : `There is room for ${["better communication", "good habits too"][stones - 1]}. Keep going.`}
      </p>
      <ul>
        {TASKS.map((t, i) => (
          <li key={t}><button type="button" aria-pressed={given[i]} onClick={() => toggle(i)}>{t}</button></li>
        ))}
      </ul>
    </div>
  );
}
