"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ArrowLeft, Plus, X, RotateCcw, MessageCircle } from "lucide-react";
import { evaluate, ESSENTIALIST_NOTES, LIFE_AREAS, type DecideResult } from "../../lib/decide";
import { SITE, WHATSAPP_URL } from "../../lib/config";
import PathNav from "../PathNav";
import { Wall, Drop, LETTER } from "./Stones";
import "../play/play.css";

type Step = "decision" | "criteria" | "options" | "score" | "hope" | "reveal";

const START = 45; // where every stone waits before it is lifted
const LIFT_LINES = ["Does each option give you this?", "Now this one.", "Last one. Be honest."];
// A full round to play with, for anyone who wants to see how it feels first.
const EXAMPLE = {
  decision: "How should I spend Saturday?",
  criteria: ["Gives me energy", "Time with people I love", "Costs almost nothing"],
  options: ["A hike with friends", "Catch up on work", "Sleep until noon"],
};

const BG = "var(--night)";
const CARD = "var(--night-3)";
const AMBER = "var(--three)";
const GRAD = "linear-gradient(135deg, var(--three) 0%, color-mix(in oklab, var(--three) 70%, white) 100%)";

const input: React.CSSProperties = {
  border: "1.5px solid rgba(255,255,255,0.1)", background: CARD, color: "#fff",
  fontFamily: "var(--font-inter)", fontSize: 16,
};

export default function Decide() {
  const [step, setStep] = useState<Step>("decision");
  const [decision, setDecision] = useState("");
  const [area, setArea] = useState("");
  const [criteria, setCriteria] = useState<string[]>(["", "", ""]);
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [active, setActive] = useState<string[]>([]);
  const [matrix, setMatrix] = useState<number[][]>([]);
  const [touched, setTouched] = useState<boolean[][]>([]);
  const [lift, setLift] = useState(0);
  const [hope, setHope] = useState<number | null>(null);
  const [example, setExample] = useState(false);
  const [result, setResult] = useState<DecideResult | null>(null);

  // Every step starts at its own top.
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [step, lift]);

  const critFilled = criteria.map((c) => c.trim());
  const optsFilled = options.map((o) => o.trim()).filter(Boolean);

  function toScore(list = options) {
    const act = list.map((o) => o.trim()).filter(Boolean);
    setActive(act);
    setMatrix(act.map(() => [START, START, START]));
    setTouched(act.map(() => [false, false, false]));
    setLift(0);
    setStep("score");
  }
  function tryExample() {
    setDecision(EXAMPLE.decision); setCriteria(EXAMPLE.criteria); setOptions(EXAMPLE.options);
    setExample(true);
    toScore(EXAMPLE.options);
  }
  function setScore(oi: number, ci: number, v: number) {
    setMatrix((m) => m.map((row, i) => (i === oi ? row.map((s, j) => (j === ci ? v : s)) : row)));
    setTouched((t) => t.map((row, i) => (i === oi ? row.map((s, j) => s || j === ci) : row)));
  }
  function reveal(hoped: number | null) {
    setHope(hoped);
    setResult(evaluate(active, matrix));
    setStep("reveal");
  }
  function restart() {
    setDecision(""); setArea(""); setCriteria(["", "", ""]); setOptions(["", ""]);
    setActive([]); setMatrix([]); setTouched([]); setHope(null); setExample(false); setResult(null); setStep("decision");
  }

  // Three questions, three lifts and the gut check.
  const at = { decision: 1, criteria: 2, options: 3, score: 4 + lift, hope: 7, reveal: 7 }[step];

  return (
    <main className="min-h-screen" style={{ backgroundColor: BG, color: "#fff" }}>

      <PathNav current="decide" />

      <div className="relative z-10 max-w-xl mx-auto px-6 pt-8 pb-24">
        {step !== "reveal" && (
          <div className="trail" role="progressbar" aria-label="How far along you are" aria-valuemin={1} aria-valuemax={7} aria-valuenow={at}>
            {Array.from({ length: 7 }, (_, i) => <i key={i} data-on={i < at} />)}
          </div>
        )}

        {/* 1 — DECISION */}
        {step === "decision" && (
          <div className="lift-in">
            <Head title="What are you deciding?" sub="Name the real choice in front of you. The clearer the question, the clearer the answer." />
            <input value={decision} onChange={(e) => setDecision(e.target.value)} autoFocus
              placeholder="e.g. Which job offer should I take?"
              className="w-full rounded-xl px-4 py-3.5 outline-none mb-5" style={input} />
            <label className="block mb-2.5 text-sm font-semibold" style={{ color: "#B4B4C0" }}>What part of life is this? (optional)</label>
            <div className="flex flex-wrap gap-2">
              {LIFE_AREAS.map((a) => {
                const on = area === a;
                return (
                  <button key={a} onClick={() => setArea(on ? "" : a)}
                    className="px-3.5 py-2 rounded-full text-sm font-semibold transition-all"
                    style={{ border: on ? "none" : "1.5px solid rgba(255,255,255,0.12)", background: on ? GRAD : "transparent", color: on ? "var(--night)" : "#C4C4CC", fontFamily: "var(--font-inter)" }}>
                    {a}
                  </button>
                );
              })}
            </div>
            <Nav onNext={() => { setExample(false); setStep("criteria"); }} nextLabel="Next" disabled={!decision.trim()} />
            <button type="button" className="try" onClick={tryExample}>Just want to play? Try it with a Saturday</button>
          </div>
        )}

        {/* 2 — CRITERIA */}
        {step === "criteria" && (
          <div className="lift-in">
            <Head title="Your three non-negotiables." sub={`What will you not compromise on? ${ESSENTIALIST_NOTES.rule}`} />
            <div className="flex flex-col gap-2.5">
              {criteria.map((c, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "color-mix(in srgb, var(--three) 14%, transparent)", color: AMBER, fontWeight: 700, fontSize: 13, fontFamily: "var(--font-inter)" }}>{i + 1}</div>
                  <input value={c} onChange={(e) => setCriteria((p) => p.map((x, j) => (j === i ? e.target.value : x)))}
                    placeholder={["e.g. Lets me keep learning", "e.g. People I respect", "e.g. Protects my evenings"][i]}
                    className="flex-1 rounded-xl px-4 py-3 outline-none" style={input} />
                </div>
              ))}
            </div>
            <Nav onBack={() => setStep("decision")} onNext={() => setStep("options")} nextLabel="Next" disabled={critFilled.some((c) => !c)} />
          </div>
        )}

        {/* 3 — OPTIONS */}
        {step === "options" && (
          <div className="lift-in">
            <Head title="What are your options?" sub="List the real choices you are weighing. Two to six." />
            <div className="flex flex-col gap-2.5 mb-4">
              {options.map((o, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "color-mix(in srgb, var(--three) 14%, transparent)", color: AMBER, fontWeight: 700, fontSize: 13, fontFamily: "var(--font-inter)" }}>{String.fromCharCode(65 + i)}</div>
                  <input value={o} onChange={(e) => setOptions((p) => p.map((x, j) => (j === i ? e.target.value : x)))}
                    onKeyDown={(e) => { if (e.key === "Enter" && i === options.length - 1 && o.trim() && options.length < 6) setOptions((p) => [...p, ""]); }}
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                    className="flex-1 rounded-xl px-4 py-3 outline-none" style={input} />
                  {options.length > 2 && (
                    <button onClick={() => setOptions((p) => p.filter((_, j) => j !== i))} className="w-9 h-9 flex items-center justify-center rounded-lg" style={{ color: "var(--mute)" }} aria-label="Remove"><X size={16} /></button>
                  )}
                </div>
              ))}
            </div>
            {options.length < 6 && (
              <button onClick={() => setOptions((p) => [...p, ""])} className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: AMBER, fontFamily: "var(--font-inter)" }}>
                <Plus size={16} /> Add an option
              </button>
            )}
            <Nav onBack={() => setStep("criteria")} onNext={() => toScore()} nextLabel="Lift the stones" disabled={optsFilled.length < 2} />
          </div>
        )}

        {/* 4: LIFT, one non-negotiable at a time */}
        {step === "score" && (
          <div key={lift} className="lift-in">
            <Head title={critFilled[lift]} sub={`${LIFT_LINES[lift]} Drag each stone up. Only a clear yes goes over the line.`} />
            <Wall options={active} values={matrix.map((row) => row[lift])} label={critFilled[lift]}
              touched={touched.map((row) => row[lift])} onChange={(oi, v) => setScore(oi, lift, v)} />
            <Nav onBack={() => (lift ? setLift(lift - 1) : setStep(example ? "decision" : "options"))}
              onNext={() => (lift < 2 ? setLift(lift + 1) : setStep("hope"))}
              nextLabel={touched.every((row) => row[lift]) ? "Next" : "Lift every stone"} disabled={!touched.every((row) => row[lift])} />
          </div>
        )}

        {/* 5: THE GUT CHECK */}
        {step === "hope" && (
          <div className="lift-in">
            <Head title="Before you look." sub="Which one are you secretly hoping for? Go with the first one that comes up." />
            <div className="hopes">
              {active.map((o, i) => (
                <button key={i} type="button" onClick={() => reveal(i)}><i aria-hidden="true">{LETTER(i)}</i>{o}<ArrowRight size={18} aria-hidden="true" /></button>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <button onClick={() => { setLift(2); setStep("score"); }} className="inline-flex items-center gap-1.5 py-3 text-sm font-semibold" style={{ color: "#B4B4C0" }}><ArrowLeft size={15} /> Back</button>
              <button onClick={() => reveal(null)} className="py-3 text-sm font-semibold" style={{ color: "#B4B4C0" }}>I honestly don&apos;t know</button>
            </div>
          </div>
        )}

        {/* REVEAL */}
        {step === "reveal" && result && (
          <div className="pt-2 text-center">
            <Drop result={result} />
            <div className="after-drop" style={{ "--n": result.ranked.filter((r) => !r.passes).length } as React.CSSProperties}>
              {result.winner ? (
                <>
                  <h2 className="verdict-name">{result.winner.name}</h2>
                  <p className="verdict-text">It stayed a clear yes on all three of your non-negotiables.</p>
                </>
              ) : (
                <>
                  <h2 className="verdict-name">Nothing stayed up.</h2>
                  <p className="verdict-text">
                    That is a real answer, not a failure. {ESSENTIALIST_NOTES.rule} Keep looking, or decide which non-negotiable you can honestly live without.
                    {result.closest && <> The closest was <strong style={{ color: "#fff" }}>{result.closest.name}</strong>.</>}
                  </p>
                </>
              )}
              {hope !== null && (
                <p className="hoped">
                  {result.winner?.name === active[hope]
                    ? "And it is the one you were hoping for. You already knew."
                    : <>You were hoping for <strong>{active[hope]}</strong>. Notice how you feel about that right now. It counts too.</>}
                </p>
              )}

              <ul className="why">
                {result.ranked.map((r, i) => (
                  <li key={i} data-yes={r.passes}>
                    <b>{r.name}</b>
                    <span>{r.passes ? "A clear yes on all three" : `Fell on "${critFilled[r.scores.indexOf(r.min)]}", ${r.min} out of 100`}</span>
                  </li>
                ))}
              </ul>

            <button onClick={restart} className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all hover:-translate-y-0.5" style={{ background: GRAD, color: "var(--night)", fontFamily: "var(--font-inter)", fontSize: 16 }}>
              <RotateCcw size={17} /> Work through another decision
            </button>
            {WHATSAPP_URL && (
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="mt-3 w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold transition-all hover:-translate-y-0.5" style={{ border: `1.5px solid ${AMBER}66`, color: AMBER, fontFamily: "var(--font-inter)", fontSize: 15 }}>
                <MessageCircle size={16} /> Join the {SITE.name} community
              </a>
            )}
            <a href="/" className="mt-5 inline-block text-sm font-semibold" style={{ color: "#B4B4C0", fontFamily: "var(--font-inter)" }}>Back to the three paths</a>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function Head({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-6 pl-4" style={{ borderLeft: `4px solid ${AMBER}` }}>
      <h2 className="font-black text-white mb-2" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(24px, 6vw, 34px)", lineHeight: 1.1 }}>{title}</h2>
      <p className="text-base" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)" }}>{sub}</p>
    </div>
  );
}

function Nav({ onBack, onNext, nextLabel, disabled }: { onBack?: () => void; onNext: () => void; nextLabel: string; disabled?: boolean }) {
  return (
    <div className="mt-8 flex items-center gap-3">
      {onBack && (
        <button onClick={onBack} className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-xl text-sm font-semibold" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)" }}>
          <ArrowLeft size={15} /> Back
        </button>
      )}
      <button onClick={onNext} disabled={disabled}
        className="flex-1 inline-flex items-center justify-center gap-2 py-4 rounded-xl font-bold transition-all hover:-translate-y-0.5 disabled:opacity-40"
        style={{ background: GRAD, color: "var(--night)", fontFamily: "var(--font-inter)", fontSize: 15 }}>
        {nextLabel} <ArrowRight size={16} />
      </button>
    </div>
  );
}
