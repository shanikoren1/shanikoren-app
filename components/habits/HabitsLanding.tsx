"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  Camera, Timer, Users, ArrowRight, Headphones, Target,
  Fingerprint, Layers, Flame, Mic, MessageCircle,
} from "lucide-react";
import { SITE, WHATSAPP_URL, AUDIOBOOK_URL, PODCAST_URL } from "../../lib/config";
import PathNav from "../PathNav";
import Motion from "../motion/Motion";
import ClimbGame from "./ClimbGame";
import type { FocusGoal } from "../../lib/goals";

const HUB_KEY = "become_member";

const JoinFlow = dynamic(() => import("../JoinFlow"), { ssr: false });

const FLAME = "linear-gradient(135deg, var(--flame) 0%, var(--gold-2) 100%)";

const LOOP = [
  { icon: Target, title: "Show up", text: "Your calendar says it's time, so you start." },
  { icon: Camera, title: "Prepare your space", text: "Get everything you need in front of you, no excuses left." },
  { icon: Timer, title: "Focus", text: "Start the timer. 20, 45 or 60 minutes of just you and the work." },
  { icon: Users, title: "Get cheered on", text: "Share your win with the group and feel the cheers come back." },
];

const TRUTHS = [
  { icon: Fingerprint, tag: "Identity", title: "You become your habits", text: "Every action is a vote for the person you want to be." },
  { icon: Layers, tag: "Systems", title: "Systems beat goals", text: "You don't rise to your goals, you fall to your systems. So we build you one: two habits, a time, a place." },
  { icon: Users, tag: "Community", title: "You're not alone", text: "We do this together. Every day we check in, share the win, and cheer each other on." },
];

export default function HabitsLanding() {
  const [showJoin, setShowJoin] = useState(false);
  const [climbing, setClimbing] = useState(true);
  const [hubData, setHubData] = useState<{ firstName: string; focus: FocusGoal[] } | null>(null);
  const [joinInitial, setJoinInitial] = useState<{ step: "done"; focus: FocusGoal[]; firstName: string } | null>(null);

  const open = () => { setJoinInitial(null); setShowJoin(true); };

  useEffect(() => {
    if (window.location.hash === "#join") { setJoinInitial(null); setShowJoin(true); }
    try {
      const raw = localStorage.getItem(HUB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.focus) setHubData(parsed);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const inView = new Set<Element>();
    const seen = new IntersectionObserver((entries) => {
      for (const en of entries) inView[en.isIntersecting ? "add" : "delete"](en.target);
      setClimbing(inView.size > 0);
    }, { rootMargin: "0px 0px -25% 0px" });
    document.querySelectorAll("#climb, #start").forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, []);

  function openHub() {
    if (!hubData) return;
    setJoinInitial({ step: "done", focus: hubData.focus, firstName: hubData.firstName });
    setShowJoin(true);
  }

  return (
    <main style={{ backgroundColor: "var(--night)" }}>
      {/* NAV */}
      <Motion />
      <div className="absolute top-0 inset-x-0 z-40"><PathNav current="habits" /></div>

      {/* HERO */}
      <section id="start" className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center overflow-hidden">
        <div className="absolute inset-0 slow-zoom" style={{ translate: "0 calc(var(--scroll, 0) * 18%)", backgroundImage: "url('/mountain-hero.webp')", backgroundSize: "cover", backgroundPosition: "center", filter: "var(--photo)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, color-mix(in srgb, var(--night) 55%, transparent) 0%, color-mix(in srgb, var(--night) 35%, transparent) 45%, color-mix(in srgb, var(--night) 95%, transparent) 100%)" }} />

        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="mono-label inline-block mb-6 px-3 py-1 rounded-full"
            style={{ border: "1px solid color-mix(in srgb, var(--gold-2) 40%, transparent)", color: "var(--gold-2)", backgroundColor: "color-mix(in srgb, var(--flame) 8%, transparent)" }}>
            Shani Koren · {SITE.parentBrand}
          </span>

          <h1 className="font-black text-white mb-5" style={{
            fontFamily: "var(--font-outfit)", fontSize: "clamp(52px, 12vw, 104px)", lineHeight: 0.95, letterSpacing: "-0.04em", textShadow: "0 4px 40px rgba(0,0,0,0.5)",
          }}>
            The best<br />time is now.
          </h1>

          <p className="text-lg md:text-xl mx-auto mb-9" style={{ color: "#D4D4DC", fontFamily: "var(--font-inter)", maxWidth: 520, textShadow: "0 2px 20px rgba(0,0,0,0.6)" }}>
            You decide who you become. Choose your habits, show up for them, build your network naturally, and achieve your shared goals.
          </p>

          <div className="flex flex-col items-center gap-3">
            <button onClick={open}
              className="group inline-flex items-center gap-2.5 px-9 py-4 rounded-xl font-bold text-black transition-all duration-300 hover:-translate-y-1"
              style={{ background: FLAME, fontFamily: "var(--font-inter)", fontSize: "1.1rem", boxShadow: "0 10px 40px color-mix(in srgb, var(--flame) 45%, transparent)" }}>
              <Flame size={20} /> Start your 3-week sprint
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
          </div>
          <a href="#climb" className="mt-5 inline-block font-semibold text-white underline underline-offset-4" style={{ fontSize: 16, textShadow: "0 2px 14px rgba(0,0,0,.7)" }}>Or try the climb first</a>
          <p className="mono-label mt-4" style={{ color: "rgba(255,255,255,0.7)" }}>Free. Takes two minutes.</p>
        </div>
      </section>

      {/* TRY IT: the whole sprint as a one-minute climb */}
      <section id="climb" className="px-4 sm:px-6 pt-4 pb-10" style={{ backgroundColor: "var(--night)" }}>
        <ClimbGame onStart={open} />
      </section>

      {/* ONE-SENTENCE INTRO */}
      <section className="pt-10 pb-10 px-6" style={{ backgroundColor: "var(--night)" }}>
        <div data-reveal className="max-w-2xl mx-auto text-center">
          <p className="mono-label mb-4" style={{ color: "var(--two)" }}>The idea behind it</p>
          <h2 className="font-black text-white" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(26px, 5vw, 44px)", lineHeight: 1.15, letterSpacing: "-0.03em" }}>
            After analyzing the book <span className="text-sunset">Atomic Habits</span>, we build a system that actually works.
          </h2>
        </div>
      </section>

      {/* THE DAILY LOOP — moved up */}
      <section className="py-16 px-6" style={{ backgroundColor: "var(--night-2)" }}>
        <div className="max-w-5xl mx-auto">
          <div data-reveal className="text-center mb-12">
            <p className="mono-label mb-3" style={{ color: "var(--two)" }}>How it works, every day</p>
            <h2 className="font-black text-white" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(26px, 5vw, 44px)", letterSpacing: "-0.03em" }}>
              Four steps. Every single day.
            </h2>
          </div>
          <div className="loop-cards grid grid-cols-2 lg:grid-cols-4 gap-4">
            {LOOP.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="rounded-2xl p-5" style={{ "--i": i, "--c": ["var(--one)", "var(--two)", "var(--three)", "var(--cream)"][i], background: "var(--night-3)", border: "1px solid rgba(255,255,255,0.07)" } as React.CSSProperties}>
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: "var(--ink)" }}><Icon size={20} color="var(--two)" /></div>
                  <span className="mono-label block mb-1.5" style={{ color: "var(--mute)" }}>Step {i + 1}</span>
                  <h3 className="font-bold text-white mb-1.5" style={{ fontFamily: "var(--font-outfit)", fontSize: 18 }}>{s.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)" }}>{s.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* IDENTITY / SYSTEMS / COMMUNITY */}
      <section className="py-16 px-6" style={{ backgroundColor: "var(--night)" }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid sm:grid-cols-3 gap-4">
            {TRUTHS.map((l) => {
              const Icon = l.icon;
              return (
                <div data-reveal key={l.tag} className="rounded-2xl p-6" style={{ background: "var(--night-3)", border: "1px solid rgba(255,255,255,0.07)" }}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: FLAME }}><Icon size={20} color="var(--night)" /></div>
                    <span className="mono-label" style={{ color: "var(--two)" }}>{l.tag}</span>
                  </div>
                  <h3 className="font-bold text-white mb-2" style={{ fontFamily: "var(--font-outfit)", fontSize: 20 }}>{l.title}</h3>
                  <p className="text-base leading-relaxed" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)" }}>{l.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHATSAPP */}
      <section className="py-14 px-6" style={{ backgroundColor: "var(--night)" }}>
        <div data-reveal className="max-w-3xl mx-auto rounded-3xl p-7 sm:p-9 flex flex-col sm:flex-row items-center gap-6"
          style={{ background: "color-mix(in srgb, var(--flame) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--two) 30%, transparent)", boxShadow: "0 0 50px color-mix(in srgb, var(--flame) 8%, transparent)" }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: FLAME }}>
            <MessageCircle size={26} color="var(--night)" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="mono-label mb-1" style={{ color: "var(--two)" }}>WhatsApp group</p>
            <h3 className="font-black text-white mb-1.5" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(20px, 4vw, 28px)" }}>
              The daily check-in lives here.
            </h3>
            <p className="text-sm" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)" }}>
              Show up, share your win, get cheered on. Every day.
            </p>
          </div>
          {WHATSAPP_URL && (
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
              className="flex-shrink-0 inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold text-black transition-all hover:-translate-y-0.5"
              style={{ background: FLAME, fontFamily: "var(--font-inter)", fontSize: 15, boxShadow: "0 8px 30px color-mix(in srgb, var(--flame) 35%, transparent)" }}>
              <MessageCircle size={17} /> Join group
            </a>
          )}
        </div>
      </section>

      {/* LISTEN — podcast first */}
      <section className="py-16 px-6" style={{ backgroundColor: "var(--night)" }}>
        <div data-reveal className="max-w-2xl mx-auto text-center">
          <h2 className="font-black text-white mb-3" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(24px, 4vw, 36px)", letterSpacing: "-0.03em" }}>
            Listen along with us.
          </h2>
          <p className="text-base leading-relaxed mb-7 mx-auto" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)", maxWidth: 420 }}>
            We all speak one language here, <em>Atomic Habits</em> by James Clear.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a href={PODCAST_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 font-bold rounded-xl text-black transition-all hover:-translate-y-0.5"
              style={{ background: FLAME, fontFamily: "var(--font-inter)" }}>
              <Mic size={17} /> Listen to the podcast
            </a>
            <a href={AUDIOBOOK_URL} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 font-semibold rounded-xl transition-all hover:-translate-y-0.5"
              style={{ border: "1.5px solid color-mix(in srgb, var(--two) 50%, transparent)", color: "var(--two)", fontFamily: "var(--font-inter)" }}>
              <Headphones size={16} /> Full audiobook
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="pt-16 pb-10 px-6 text-center" style={{ backgroundColor: "var(--night)", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <p className="text-sunset font-black mb-5" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(56px, 16vw, 140px)", lineHeight: 0.9, letterSpacing: "-0.04em" }}>{SITE.name}</p>
        <div className="flex items-center justify-center gap-6 mb-4 text-sm" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)" }}>
          <span>Privacy</span><span>Terms</span><span>Support</span>
        </div>
        <p className="text-xs" style={{ color: "var(--mute)", fontFamily: "var(--font-inter)" }}>
          Created by Shani Koren. A {SITE.parentBrand} community. 2026.
        </p>
      </footer>

      {/* Sticky CTA (mobile), out of the way while the opening or the climb is on screen */}
      {!showJoin && !climbing && (
        <div className="fixed bottom-0 inset-x-0 z-40 p-4 sm:hidden" style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom))", background: "linear-gradient(180deg, color-mix(in srgb, var(--night) 0%, transparent) 0%, color-mix(in srgb, var(--night) 90%, transparent) 40%)" }}>
          {hubData ? (
            <button onClick={openHub}
              className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-black"
              style={{ background: FLAME, fontFamily: "var(--font-inter)", fontSize: "1.05rem", boxShadow: "0 8px 36px color-mix(in srgb, var(--flame) 55%, transparent)" }}>
              Welcome back {hubData.firstName ? `, ${hubData.firstName}` : ""}! → your links
            </button>
          ) : (
            <button onClick={open}
              className="w-full inline-flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-black"
              style={{ background: FLAME, fontFamily: "var(--font-inter)", fontSize: "1.05rem", boxShadow: "0 8px 36px color-mix(in srgb, var(--flame) 55%, transparent)" }}>
              <Flame size={19} /> Start now <ArrowRight size={17} />
            </button>
          )}
        </div>
      )}

      {/* Returning member banner (desktop) */}
      {!showJoin && hubData && (
        <button onClick={openHub}
          className="fixed bottom-6 right-6 z-40 hidden sm:inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-black shadow-xl transition-all hover:-translate-y-0.5"
          style={{ background: FLAME, fontFamily: "var(--font-inter)", fontSize: 14, boxShadow: "0 8px 30px color-mix(in srgb, var(--flame) 50%, transparent)" }}>
          🔥 Your links →
        </button>
      )}

      {showJoin && (
        <JoinFlow
          onClose={() => setShowJoin(false)}
          initialStep={joinInitial?.step}
          initialFocus={joinInitial?.focus}
          initialFirstName={joinInitial?.firstName}
        />
      )}
    </main>
  );
}
