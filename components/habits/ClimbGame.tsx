"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Footprints, RotateCcw } from "lucide-react";
import { SITE } from "../../lib/config";
import { onTrail } from "../hub/Demos";
import "../play/play.css";

/**
 * Three weeks in one minute. Hold to climb, a day at a time. Life gets in the way, and the
 * player chooses between the two-minute version and skipping. One skip costs a day.
 * Two in a row and you start to slide.
 */

const TOP = SITE.sprintWeeks * 7;
const PACE = 300; // milliseconds a day takes while holding
const SLIDE = 2;

const HABITS = [
  { name: "Read", who: "a reader", tiny: "Read one page" },
  { name: "Move", who: "someone who moves", tiny: "Put your shoes on and step outside" },
  { name: "Write", who: "a writer", tiny: "Write one sentence" },
  { name: "Slow down", who: "someone calm", tiny: "Take three slow breaths" },
];

const LIFE = [
  { at: 3, sky: "rain", text: "It is pouring outside." },
  { at: 6, sky: "night", text: "You slept badly." },
  { at: 9, sky: "night", text: "Work ran late. It is almost midnight." },
  { at: 12, sky: "clear", text: "Friends are out, and you want to join them." },
  { at: 15, sky: "rain", text: "You just do not feel like it." },
  { at: 18, sky: "night", text: "You are far from home, and nothing is where it should be." },
] as const;
const AGAIN = { sky: "rain", text: "You skipped yesterday. Skipping again feels easier today." } as const;

type Life = { sky: string; text: string };
const STEPS = Array.from({ length: TOP + 1 }, (_, i) => onTrail(i / TOP));
const FLAGS = Array.from({ length: SITE.sprintWeeks - 1 }, (_, i) => (i + 1) * 7);

interface Game { height: number; days: number; missed: number; inARow: number; met: number[]; life: Life | null; say: string }
const FRESH: Game = { height: 0, days: 0, missed: 0, inARow: 0, met: [], life: null, say: "Hold the button and start walking." };

/** One day of showing up. Life may be waiting on the next step. */
function stepUp(g: Game, small: boolean): Game {
  if (g.life && !small) return g;
  if (g.height >= TOP) return g;
  const height = g.height + 1;
  const next = LIFE.find((l) => l.at === height && !g.met.includes(l.at));
  return {
    ...g, height, days: g.days + 1, inARow: 0,
    met: next ? [...g.met, next.at] : g.met,
    life: next ?? null,
    say: small ? "Two minutes still counts. One more step up."
      : FLAGS.includes(height) ? (height === 7 ? "One week. It is starting to feel like you." : "Two weeks. You can see the top from here.")
      : height < 7 ? "You showed up." : height < 14 ? "You showed up again." : "This is just what you do now.",
  };
}
function skip(g: Game): Game {
  const inARow = g.inARow + 1;
  const slid = inARow > 1;
  return {
    ...g, days: g.days + 1, missed: g.missed + 1, inARow,
    height: slid ? Math.max(0, g.height - SLIDE) : g.height,
    life: slid ? null : AGAIN,
    say: slid ? "Miss once and nothing happens. Miss twice and you start to slide. Climb back." : "One day missed. That is only human.",
  };
}

export default function ClimbGame({ onStart }: { onStart: () => void }) {
  const [habit, setHabit] = useState<(typeof HABITS)[number] | null>(null);
  const [game, setGame] = useState(FRESH);
  const [holding, setHolding] = useState(false);
  const walk = useRef<ReturnType<typeof setInterval> | null>(null);
  const small = useRef<HTMLButtonElement>(null);
  const won = game.height >= TOP;

  const stop = () => { if (walk.current) clearInterval(walk.current); walk.current = null; setHolding(false); };
  const go = () => {
    if (walk.current) return;
    setGame((g) => stepUp(g, false));
    setHolding(true);
    walk.current = setInterval(() => setGame((g) => stepUp(g, false)), PACE);
  };
  // Life or the summit stops the walk.
  useEffect(() => { if (game.life || won) stop(); }, [game.life, won]);
  useEffect(() => { if (game.life) { try { navigator.vibrate?.(25); } catch { /* not supported */ } } }, [game.life]);
  useEffect(() => stop, []);
  // On a keyboard the held button is gone now, so hand the focus on once the key is released.
  const keys = useRef(false);
  useEffect(() => {
    if (!game.life || !keys.current) return;
    const hand = () => small.current?.focus();
    window.addEventListener("keyup", hand, { once: true });
    return () => window.removeEventListener("keyup", hand);
  }, [game.life]);

  const [x, y] = STEPS[game.height];
  const light = game.height / TOP;

  return (
    <div className="climb-game" data-sky={game.life?.sky ?? "clear"} style={{ "--light": light } as React.CSSProperties}>
      <div className="climb-peak">
        <svg viewBox="0 0 400 310" role="img" aria-label={`Step ${game.height} of ${TOP} on the way up the mountain`}>
          <circle className="sun" cx="318" cy="96" r="30" />
          <path d="M0 310 L70 250 L118 262 L196 96 L214 52 L240 92 L262 104 L330 226 L362 214 L400 310Z" fill="var(--peak-a)" />
          <path d="M214 52 L240 92 L262 104 L330 226 L362 214 L400 310 H250 L226 214 L240 150Z" fill="var(--peak-b)" />
          <path d="M196 96 L214 52 L240 92 L228 108 L216 98 L206 114Z" fill="#FFE9CF" />
          {STEPS.map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={i <= game.height ? 4.5 : 3} fill={i <= game.height ? "var(--three)" : "var(--foot)"} />)}
          {FLAGS.map((f) => (
            <g key={f} className="flag" data-up={game.height >= f} transform={`translate(${STEPS[f][0]} ${STEPS[f][1]})`}><path d="M0 0 V-24" stroke="var(--cream)" strokeWidth="2.5" /><path d="M0 -24 L15 -18.5 L0 -13Z" fill="var(--one)" /></g>
          ))}
          <g className="flag" data-up={won} transform="translate(214 54)"><path d="M0 0 V-32" stroke="var(--cream)" strokeWidth="3" /><path d="M0 -32 L22 -24 L0 -16Z" fill="var(--two)" /></g>
          <g className="walker" data-walking={holding} style={{ transform: `translate(${x}px, ${y}px)` }}>
            <g className="body">
              <path d="M-3 -2 L-6 8 M2 -2 L6 8" stroke="var(--cream)" strokeWidth="3.6" strokeLinecap="round" />
              <rect x="-6" y="-17" width="11" height="17" rx="5" fill="var(--two)" /><rect x="-10.5" y="-15" width="6.5" height="11" rx="3" fill="var(--one)" />
              <circle cx="1" cy="-22.5" r="5.8" fill="var(--cream)" />
            </g>
          </g>
        </svg>
        <div className="rain" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 6.4 + 2) % 100}%`, animationDelay: `${-((i * 37) % 70) / 100}s` }} />)}</div>
      </div>

      <div className="climb-side">
        {!habit ? (
          <>
            <h2>Three weeks, in one minute.</h2>
            <p>Pick a habit and climb. Hold the button to walk, and see what you do when life gets in the way.</p>
            <div className="picks" role="group" aria-label="Pick a habit">
              {HABITS.map((h) => <button key={h.name} type="button" onClick={() => { setHabit(h); setGame(FRESH); }}>{h.name}<ArrowRight size={17} aria-hidden="true" /></button>)}
            </div>
          </>
        ) : won ? (
          <>
            <h2>You made it up.</h2>
            <p aria-live="polite">
              {game.missed === 0 ? `${game.days} days, and you showed up for every one.` : `It took ${game.days} days. You missed ${game.missed}, and came back.`} That is what makes you {habit.who}.
            </p>
            <button key="start" type="button" className="play-go flame" onClick={onStart} data-magnetic>Now do it for real <ArrowRight size={19} aria-hidden="true" /></button>
            <button type="button" className="quiet" onClick={() => { setHabit(null); setGame(FRESH); }}><RotateCcw size={16} aria-hidden="true" /> Climb again</button>
          </>
        ) : (
          <>
            <p className="count"><strong>Day {game.days}</strong><span>{TOP - game.height} {TOP - game.height === 1 ? "step" : "steps"} to the top</span></p>
            <p className="climb-say" aria-live="polite">{game.life ? <b>{game.life.text}</b> : game.say}</p>
            {game.life ? (
              <div className="choice">
                <button ref={small} type="button" className="play-go flame" onClick={() => setGame((g) => stepUp(g, true))}><span><small>Just two minutes</small>{habit.tiny}</span></button>
                <button type="button" className="line-btn" onClick={() => setGame(skip)}>{game.inARow ? "Skip again" : "Skip today"}</button>
              </div>
            ) : (
              <button key="hold" type="button" className="play-go flame hold" data-held={holding}
                onPointerDown={(e) => { keys.current = false; if (e.button === 0) { e.currentTarget.setPointerCapture(e.pointerId); go(); } }}
                onPointerUp={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); keys.current = true; if (!e.repeat) go(); } }} onKeyUp={stop} onBlur={stop}
                onClick={(e) => { if (e.detail === 0 && !walk.current) setGame((g) => stepUp(g, false)); }}>
                <Footprints size={20} aria-hidden="true" /> Hold to climb
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
