"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Plus, X, ArrowRight, Flame, Shuffle, RotateCcw, MessageCircle } from "lucide-react";
import { CONNECT_LAYERS } from "../../lib/connectQuestions";
import { SITE, WHATSAPP_URL } from "../../lib/config";
import PathNav from "../PathNav";
import "../play/play.css";

/**
 * The question game, played around a campfire. A spark picks who is next, they turn the
 * card, answer out loud, and throw the card into the fire. Every answer feeds the fire
 * and lights a star, and the questions open up as it grows.
 */

type Phase = "setup" | "play" | "done";
type Turn = "choosing" | "facedown" | "open" | "burning";

const MAX_PEOPLE = 12;
const FULL_FIRE = 12; // answers until the fire is at its biggest
const THROW = 80; // pixels down that count as "into the fire"
const SWAP = 110; // pixels sideways that count as "ask me something else"

interface Card { layerIdx: number; question: string }

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

/** Star places are fixed by their number, so the sky never jumps around. */
const star = (i: number) => ({ x: 6 + ((i * 37 + 11) % 89), y: 8 + ((i * 53 + 7) % 80) });

/** Seats on a half circle around the fire, in percent of the stage. */
function seat(i: number, n: number) {
  const a = Math.PI * (n === 1 ? 0.5 : 1 - i / (n - 1));
  return { left: `${50 + Math.cos(a) * 41}%`, bottom: `${10 + Math.sin(a) * 58}%` };
}

export default function Connect() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [people, setPeople] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [turn, setTurn] = useState<Turn>("choosing");
  const [who, setWho] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [answers, setAnswers] = useState(0);
  const [card, setCard] = useState<Card | null>(null);
  const [cardKey, setCardKey] = useState(0);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [sparks, setSparks] = useState<number[]>([]);
  const used = useRef<Record<string, number[]>>({});
  const grab = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const timers = useRef<number[]>([]);
  const nameBox = useRef<HTMLInputElement>(null);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // ---- setting up ----
  const name = typed.trim();
  const ready = people.length + (name ? 1 : 0) >= 2;

  function addPerson() {
    if (!name || people.length >= MAX_PEOPLE) return;
    setPeople([...people, name]);
    setTyped("");
    nameBox.current?.focus();
  }

  // ---- playing ----
  const draw = useCallback((answered: number, count: number): Card => {
    const perLayer = Math.max(count, 3);
    const layerIdx = Math.min(CONNECT_LAYERS.length - 1, Math.floor(answered / perLayer));
    const layer = CONNECT_LAYERS[layerIdx];
    let seen = used.current[layer.id] ?? [];
    let pool = layer.questions.map((_, i) => i).filter((i) => !seen.includes(i));
    if (!pool.length) { seen = []; pool = layer.questions.map((_, i) => i); }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    used.current[layer.id] = [...seen, pick];
    return { layerIdx, question: layer.questions[pick] };
  }, []);

  /** Everyone gets one turn per lap, in a surprising order, and nobody twice in a row. */
  const nextTurn = useCallback((group: string[], waiting: number[], last: number, answered: number) => {
    let line = waiting;
    if (!line.length) {
      line = group.map((_, i) => i);
      for (let i = line.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [line[i], line[j]] = [line[j], line[i]]; }
      if (line[0] === last && line.length > 1) line.push(line.shift()!);
    }
    const [chosen, ...rest] = line;
    setQueue(rest);
    setCard(draw(answered, group.length));
    setCardKey((k) => k + 1);

    if (still()) { setWho(chosen); setTurn("facedown"); return; }
    // The spark runs around the circle, slows down, and lands on the chosen one.
    setTurn("choosing");
    const n = group.length;
    const hops = n * (n < 5 ? 2 : 1) + 1;
    let at = 0;
    for (let h = 0; h <= hops; h++) {
      const seatNow = (((chosen - (hops - h)) % n) + n) % n;
      later(() => { setWho(seatNow); if (h === hops) { buzz(18); setTurn("facedown"); } }, at);
      at += 55 + (h / hops) ** 3 * 230;
    }
  }, [draw]);

  function start() {
    const group = name ? [...people, name].slice(0, MAX_PEOPLE) : people;
    if (group.length < 2) return;
    setPeople(group); setTyped("");
    again(group);
  }
  function again(group = people) {
    timers.current.forEach(clearTimeout);
    used.current = {};
    setAnswers(0); setPhase("play");
    window.scrollTo({ top: 0, behavior: "instant" });
    nextTurn(group, [], -1, 0);
  }
  function newGroup() { timers.current.forEach(clearTimeout); setPeople([]); setPhase("setup"); }
  function finish() { timers.current.forEach(clearTimeout); setPhase("done"); window.scrollTo({ top: 0, behavior: "instant" }); }

  const crackle = useCallback(() => {
    if (still()) return;
    const id = Date.now() + Math.random();
    setSparks((s) => [...s.slice(-3), id]);
    later(() => setSparks((s) => s.filter((x) => x !== id)), 1100);
  }, []);

  const open = useCallback(() => { setTurn("open"); buzz(10); }, []);
  const burn = useCallback(() => {
    if (turn !== "open") return;
    setTurn("burning"); setDrag(null);
    const total = answers + 1;
    later(() => { setAnswers(total); crackle(); buzz(30); }, still() ? 0 : 420);
    later(() => nextTurn(people, queue, who, total), still() ? 60 : 1150);
  }, [turn, answers, people, queue, who, nextTurn, crackle]);
  const swap = useCallback(() => {
    if (turn !== "open") return;
    setDrag(null); setCard(draw(answers, people.length)); setCardKey((k) => k + 1);
  }, [turn, answers, people.length, draw]);

  // Space or Enter moves the game on, for a shared screen. Focused buttons keep their own keys.
  useEffect(() => {
    if (phase !== "play") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || (e.key !== " " && e.key !== "Enter") || (e.target as Element).closest("a, button")) return;
      e.preventDefault();
      if (turn === "facedown") open(); else burn();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, turn, open, burn]);

  // ---- throwing the card ----
  function down(e: React.PointerEvent) {
    if (turn !== "open") return;
    grab.current = { x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: React.PointerEvent) {
    const g = grab.current;
    if (!g) return;
    const x = e.clientX - g.x, y = e.clientY - g.y;
    if (Math.hypot(x, y) > 6) g.moved = true;
    if (g.moved) setDrag({ x, y: Math.max(-24, y) });
  }
  function up() {
    const g = grab.current;
    grab.current = null;
    if (!g?.moved || !drag) { setDrag(null); return; }
    if (drag.y > THROW && drag.y > Math.abs(drag.x)) burn();
    else if (Math.abs(drag.x) > SWAP) swap();
    else setDrag(null);
  }

  const layer = CONNECT_LAYERS[card?.layerIdx ?? 0];
  const heat = phase === "setup" ? 0.25 + Math.min(people.length, 6) * 0.05 : 0.45 + Math.min(answers / FULL_FIRE, 1) * 0.55;
  const near = drag ? Math.max(0, Math.min(1, drag.y / THROW)) : 0;
  const face = turn === "open" || turn === "burning";

  const circle = (
    <div className="circle" style={{ "--heat": heat + near * 0.12 } as React.CSSProperties}>
      {people.map((p, i) => (
        <div key={i} className="seat" data-on={phase === "play" && who === i} data-many={people.length > 7} style={seat(i, people.length)}>
          {phase === "setup"
            ? <button type="button" onClick={() => setPeople(people.filter((_, j) => j !== i))} aria-label={`Remove ${p}`}><b>{[...p][0]?.toUpperCase()}</b><X size={13} aria-hidden="true" /></button>
            : <b aria-hidden="true">{[...p][0]?.toUpperCase()}</b>}
          <span>{p}</span>
        </div>
      ))}
      <button type="button" className="fire" onClick={crackle} aria-label="Poke the fire">
        <svg viewBox="0 0 200 220" aria-hidden="true">
          <g className="flames">
            <path className="f1" d="M100 8 C122 52 168 78 166 132 C165 176 136 198 100 198 C64 198 35 176 34 132 C33 98 56 88 62 56 C76 66 82 76 84 88 C98 66 104 38 100 8Z" />
            <path className="f2" d="M104 62 C118 92 146 108 144 146 C143 178 124 196 100 196 C76 196 57 178 58 148 C59 126 74 118 80 98 C88 106 92 112 94 120 C102 104 106 84 104 62Z" />
            <path className="f3" d="M101 112 C110 130 126 142 125 164 C124 184 114 196 100 196 C86 196 76 184 77 166 C78 150 92 140 101 112Z" />
          </g>
          <path d="M30 206 L160 178 L166 192 L36 220Z" fill="#5B3524" /><path d="M170 206 L40 178 L34 192 L164 220Z" fill="#7A4A31" />
          <circle cx="37" cy="213" r="7" fill="#C98A5C" /><circle cx="163" cy="213" r="7" fill="#C98A5C" />
        </svg>
        {sparks.map((id) => (
          <span key={id} className="sparks" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--sx": `${(i - 4) * 19 + (i % 3) * 6}px`, "--sy": `${-120 - ((i * 47) % 90)}px`, animationDelay: `${i * 22}ms` } as React.CSSProperties} />)}
          </span>
        ))}
      </button>
    </div>
  );

  return (
    <main className="camp" data-phase={phase}>
      <div className="night-sky" aria-hidden="true" style={{ "--night": phase === "setup" ? 0 : Math.min(answers / FULL_FIRE, 1) } as React.CSSProperties}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {phase === "done" && answers > 1 && <polyline points={Array.from({ length: Math.min(answers, 60) }, (_, i) => star(i)).sort((a, b) => a.x - b.x).map((s) => `${s.x},${s.y}`).join(" ")} />}
        </svg>
        {Array.from({ length: Math.min(answers, 60) }, (_, i) => <i key={i} style={{ left: `${star(i).x}%`, top: `${star(i).y}%` }} />)}
      </div>

      <PathNav current="connect" />

      {phase === "setup" && (
        <div className="camp-setup lift-in">
          <div>
            <h1>Turn the room into a real conversation.</h1>
            <p>Sit everyone around the fire. One phone, passed around. A spark picks who is next, and the questions open up as the fire grows.</p>
            <form className="who-form" onSubmit={(e) => { e.preventDefault(); addPerson(); }}>
              <label htmlFor="player">Who is here?</label>
              <div>
                <input id="player" ref={nameBox} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={people.length ? "And who else?" : "First name"} autoCapitalize="words" autoComplete="off" maxLength={24} enterKeyHint="done" />
                <button type="submit" disabled={!name || people.length >= MAX_PEOPLE}><Plus size={18} aria-hidden="true" /> Add</button>
              </div>
            </form>
            <button type="button" className="play-go" onClick={start} disabled={!ready} data-magnetic>Light the fire <ArrowRight size={19} aria-hidden="true" /></button>
            <p className="hint" aria-live="polite">{ready ? "Tap a name to take it out of the circle." : people.length ? "One more person and you can start." : "Two people or more. No sign up."}</p>
          </div>
          {circle}
        </div>
      )}

      {phase === "play" && card && (
        <div className="camp-play">
          <p className="layer"><strong>{layer.title}</strong><span>{layer.subtitle}</span></p>

          <div className="table">
            <div key={cardKey} className="qcard" data-face={face} data-turn={turn} data-held={!!drag}
              style={drag ? { transform: `translate(${drag.x}px, ${drag.y}px) rotate(${drag.x / 22}deg) scale(${1 - near * 0.12})` } : undefined}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { grab.current = null; setDrag(null); }}>
              <button type="button" className="qback" onClick={open} disabled={turn !== "facedown"} tabIndex={face ? -1 : 0} aria-hidden={face}>
                <Flame size={30} aria-hidden="true" />
                <b>{turn === "choosing" ? "And next is" : people[who]}</b>
                <span>{turn === "choosing" ? "the spark is choosing" : "This one is yours. Tap to turn it over."}</span>
              </button>
              <div className="qfront" aria-hidden={!face}>
                <b>{people[who]}</b>
                <p>{card.question}</p>
              </div>
            </div>
            <p className="sr-only" role="status">{turn === "facedown" ? `${people[who]}, it is your turn.` : turn === "open" ? `${people[who]}: ${card.question}` : ""}</p>
          </div>

          {circle}

          <div className="camp-actions">
            <button type="button" className="play-go" onClick={turn === "facedown" ? open : burn} disabled={turn === "choosing" || turn === "burning"}>
              {turn === "open" || turn === "burning" ? <><Flame size={19} aria-hidden="true" /> Answered. Into the fire</> : "Turn the card"}
            </button>
            <button type="button" className="quiet" onClick={swap} disabled={turn !== "open"}><Shuffle size={16} aria-hidden="true" /> Ask me something else</button>
            <button type="button" className="quiet" onClick={finish}>Finish</button>
          </div>
        </div>
      )}

      {phase === "done" && (
        <div className="camp-done lift-in">
          <h2>{answers ? `${answers} ${answers === 1 ? "star" : "stars"} you did not have before.` : "The fire is ready when you are."}</h2>
          <p>{answers ? "Each one is a real answer from this circle. Keep asking whenever you are together." : "Even one real question can change an evening."}</p>
          {circle}
          <button type="button" className="play-go" onClick={() => again()}><RotateCcw size={18} aria-hidden="true" /> Play again</button>
          <button type="button" className="quiet" onClick={newGroup}>Start with a new group</button>
          {WHATSAPP_URL && <a className="line-btn" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true" /> Join the {SITE.name} community</a>}
          <a className="quiet" href="/">Back to the three paths</a>
        </div>
      )}
    </main>
  );
}
