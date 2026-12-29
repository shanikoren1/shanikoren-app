"use client";

import { useState } from "react";
import { CONNECT_LAYERS } from "../../lib/connectQuestions";
import { CLEAR_YES } from "../../lib/decide";
import { SITE } from "../../lib/config";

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
const TRAIL: [number, number][] = [[22, 301], [172, 274], [142, 236], [216, 200], [172, 162], [224, 128], [214, 64]];

/** The point a given share of the way up the trail. */
function onTrail(t: number): [number, number] {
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
