"use client";

import { useRef, useState } from "react";
import { CLEAR_YES, type DecideResult } from "../../lib/decide";

/** Every option is a stone. You lift it by hand, and only a clear yes goes over the ridge. */

export const LETTER = (i: number) => String.fromCharCode(65 + i);
const SHAPES = [
  "M10 44 Q4 28 14 14 Q28 2 46 6 Q62 10 62 30 Q62 48 46 52 H22 Q12 52 10 44Z",
  "M6 38 Q4 20 20 10 Q38 0 54 10 Q66 22 60 40 Q54 54 36 53 Q12 54 6 38Z",
  "M12 48 Q2 36 8 20 Q18 4 38 5 Q58 6 63 24 Q66 44 52 51 Q30 57 12 48Z",
];
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function Stone({ i, yes }: { i: number; yes: boolean }) {
  return (
    <svg viewBox="0 0 68 58" aria-hidden="true">
      <path d={SHAPES[i % SHAPES.length]} fill={yes ? "var(--three)" : "var(--rock)"} />
      <text x="35" y="38" textAnchor="middle" fill={yes ? "var(--ink)" : "#fff"}>{LETTER(i)}</text>
    </svg>
  );
}

export function Wall({ options, values, touched, label, onChange }: {
  options: string[]; values: number[]; touched: boolean[]; label: string; onChange: (option: number, value: number) => void;
}) {
  const wall = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<number | null>(null);
  const offset = useRef(0);

  const valueAt = (y: number) => {
    const r = wall.current!.getBoundingClientRect();
    return clamp(((r.bottom - y) / r.height) * 100);
  };
  const set = (i: number, v: number) => {
    if ((v >= CLEAR_YES) !== (values[i] >= CLEAR_YES)) { try { navigator.vibrate?.(15); } catch { /* not supported */ } }
    onChange(i, v);
  };

  return (
    <div className="wall-box">
      <div className="wall" ref={wall} style={{ "--ridge": `${CLEAR_YES}%` } as React.CSSProperties}>
        <div className="yes-ridge" aria-hidden="true"><span>Clear yes</span></div>
        {options.map((o, i) => {
          const v = values[i], yes = v >= CLEAR_YES;
          return (
            <div key={i} className="lane">
              <div className="rope" aria-hidden="true" style={{ height: `${v}%` }} />
              <div className="lift-stone" role="slider" tabIndex={0} data-yes={yes} data-held={held === i} data-new={!touched[i]}
                aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}
                aria-label={`${o}: ${label}`} aria-valuetext={`${v} out of 100, ${yes ? "a clear yes" : "not a clear yes"}`}
                style={{ bottom: `${v}%`, "--wait": `${i * 0.18}s` } as React.CSSProperties}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); offset.current = valueAt(e.clientY) - v; setHeld(i); }}
                onPointerMove={(e) => { if (held === i) set(i, clamp(valueAt(e.clientY) - offset.current)); }}
                onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}
                onKeyDown={(e) => {
                  const by = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 20, PageDown: -20 }[e.key];
                  const to = e.key === "Home" ? 0 : e.key === "End" ? 100 : by === undefined ? null : clamp(v + by);
                  if (to === null) return;
                  e.preventDefault(); set(i, to);
                }}>
                <Stone i={i} yes={yes} />
                <output aria-hidden="true">{v}</output>
              </div>
            </div>
          );
        })}
      </div>
      <ul className="lane-names" aria-hidden="true">
        {options.map((o, i) => <li key={i} data-yes={values[i] >= CLEAR_YES}>{o}</li>)}
      </ul>
    </div>
  );
}

/** Stones hang at their weakest score. Whatever is under the ridge falls, and the clear yes goes to the top. */
export function Drop({ result }: { result: DecideResult }) {
  const falling = result.ranked.filter((r) => !r.passes);
  return (
    <div className="wall drop" aria-hidden="true" style={{ "--ridge": `${CLEAR_YES}%` } as React.CSSProperties}>
      <div className="yes-ridge"><span>Clear yes</span></div>
      {result.ranked.map((r) => {
        // Ranked best first, so the worst one goes first.
        const order = falling.length - 1 - falling.indexOf(r);
        const fate = r === result.winner ? "win" : r.passes ? "stay" : "fall";
        return (
          <div key={r.index} className="lane" style={{ order: r.index }}>
            <div className="lift-stone" data-yes={r.passes} data-fate={fate} style={{ bottom: `${{ win: 87, stay: r.min, fall: 9 }[fate]}%`, "--from": `${r.min}%`, "--turn": `${r.index % 2 ? 28 : -24}deg`, "--wait": `${0.5 + (r.passes ? falling.length : order) * 0.4}s` } as React.CSSProperties}>
              <Stone i={r.index} yes={r.passes} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
