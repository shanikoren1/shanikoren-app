import { MessageCircle, ArrowRight, Linkedin } from "lucide-react";
import { SITE, WHATSAPP_URL } from "../../lib/config";

const CORAL = "#FF6F91";
const ORANGE = "#FF8A1F";
const AMBER = "#FFC24D";

const HERO_PATHS = [
  { href: "/connect", label: "How we communicate", accent: CORAL },
  { href: "/habits", label: "How we build habits", accent: ORANGE },
  { href: "/decide", label: "How we make decisions", accent: AMBER },
];

// Fixed particle field (deterministic — safe for static render)
const PARTICLES = [
  { left: "5%", size: 3, color: "#FF6F91", dur: 13, delay: 0 },
  { left: "11%", size: 2, color: "#FFC24D", dur: 16, delay: 2.5 },
  { left: "17%", size: 4, color: "#FF8A1F", dur: 11, delay: 5 },
  { left: "23%", size: 2, color: "rgba(255,255,255,0.8)", dur: 15, delay: 1 },
  { left: "30%", size: 3, color: "#FFC24D", dur: 12, delay: 7 },
  { left: "37%", size: 2, color: "#FF6F91", dur: 17, delay: 3 },
  { left: "43%", size: 4, color: "#FF8A1F", dur: 10, delay: 6 },
  { left: "50%", size: 2, color: "rgba(255,255,255,0.75)", dur: 14, delay: 0.5 },
  { left: "56%", size: 3, color: "#FFC24D", dur: 13, delay: 4 },
  { left: "62%", size: 2, color: "#FF6F91", dur: 16, delay: 8 },
  { left: "68%", size: 4, color: "#FF8A1F", dur: 11, delay: 2 },
  { left: "74%", size: 2, color: "rgba(255,255,255,0.8)", dur: 15, delay: 5.5 },
  { left: "80%", size: 3, color: "#FFC24D", dur: 12, delay: 1.5 },
  { left: "86%", size: 2, color: "#FF6F91", dur: 18, delay: 6.5 },
  { left: "92%", size: 4, color: "#FF8A1F", dur: 10, delay: 3.5 },
  { left: "8%", size: 2, color: "#FFC24D", dur: 14, delay: 9 },
  { left: "27%", size: 3, color: "rgba(255,255,255,0.7)", dur: 13, delay: 7.5 },
  { left: "47%", size: 2, color: "#FF8A1F", dur: 16, delay: 4.5 },
  { left: "65%", size: 3, color: "#FF6F91", dur: 12, delay: 10 },
  { left: "83%", size: 2, color: "#FFC24D", dur: 15, delay: 2.2 },
  { left: "35%", size: 4, color: "rgba(255,255,255,0.8)", dur: 11, delay: 8.5 },
  { left: "71%", size: 2, color: "#FF8A1F", dur: 17, delay: 5 },
];

export default function Hub() {
  return (
    <main style={{ backgroundColor: "#0C0C11", color: "#fff" }}>
      {/* skip link for keyboard + screen-reader users */}
      <a href="#paths" className="sr-only focus:not-sr-only" style={{ position: "absolute", zIndex: 60, top: 8, left: 8, background: "#FFB347", color: "#0C0C11", padding: "8px 14px", borderRadius: 8, fontWeight: 700, fontFamily: "var(--font-inter)" }}>
        Skip to the three paths
      </a>

      {/* NAV */}
      <nav className="fixed top-0 inset-x-0 z-40 px-4 py-1.5 flex items-center justify-between"
        style={{ backgroundColor: "rgba(12,12,17,0.72)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <a href="/" aria-label="Become home"><img src="/logo.webp" alt="Become" className="h-24 w-auto" /></a>
        <span className="mono-label" style={{ color: "#9A9AA8" }}>by Shani Koren</span>
      </nav>

      {/* HERO — Become wordmark, method buttons, rising particles */}
      <section className="relative flex min-h-[84vh] flex-col items-center justify-center px-6 pt-24 pb-12 text-center overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 slow-zoom" style={{ backgroundImage: "url('/mountain-hero.webp')", backgroundSize: "cover", backgroundPosition: "center", opacity: 0.55 }} />
        <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(12,12,17,0.66) 0%, rgba(12,12,17,0.80) 60%, #0C0C11 100%)" }} />

        {/* rising particles */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="particle"
              style={{ left: p.left, width: p.size, height: p.size, backgroundColor: p.color, boxShadow: `0 0 6px ${p.color}`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}
            />
          ))}
        </div>

        <div className="relative z-10 w-full max-w-2xl mx-auto float-up">
          <h1 className="font-black" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(72px, 15vw, 150px)", lineHeight: 0.92, letterSpacing: "-0.04em", background: "linear-gradient(135deg, #FF6A1A 0%, #FFB347 50%, #FFF4E0 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Become
          </h1>
          <p className="font-black text-white mt-5 mb-9 mx-auto" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(26px, 4.6vw, 48px)", lineHeight: 1.08, letterSpacing: "-0.02em", maxWidth: "640px" }}>
            I turned research into simple methods you can actually use.
          </p>

          <div id="paths" className="flex flex-col gap-3.5 mx-auto" style={{ maxWidth: "500px" }}>
            {HERO_PATHS.map((p) => (
              <a
                key={p.href}
                href={p.href}
                className="group flex items-center justify-between rounded-2xl px-6 py-4 transition-all duration-300 hover:-translate-y-0.5"
                style={{ background: "rgba(18,18,25,0.5)", border: `1px solid ${p.accent}66`, backdropFilter: "blur(6px)" }}
              >
                <span className="font-black" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(18px, 3.2vw, 24px)", color: p.accent, letterSpacing: "-0.01em" }}>{p.label}</span>
                <ArrowRight size={20} color={p.accent} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </a>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: "#FFB347" }}>
            <path d="M10 4v12M4 10l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </section>

      {/* ABOUT — personal brand */}
      <section className="pt-2 pb-8 px-6" style={{ backgroundColor: "#0C0C11" }}>
        <div className="max-w-2xl mx-auto rounded-3xl p-8 sm:p-9" style={{ background: "#121219", border: "1px solid rgba(255,255,255,0.07)" }}>
          <p className="mono-label mb-4" style={{ color: "#FF8A1F" }}>About Shani Koren</p>
          <h2 className="font-black mb-5" style={{ fontFamily: "var(--font-outfit)", fontSize: "clamp(26px, 5vw, 40px)", lineHeight: 1.12, letterSpacing: "-0.02em", color: "#fff" }}>
            I study people. I work with AI. I build the bridge between them.
          </h2>
          <p className="text-lg leading-relaxed mb-6" style={{ color: "#D4D4DC", fontFamily: "var(--font-inter)" }}>
            Psychology &amp; Business at Reichman University, AI Optimization at Taboola. I turn research on how people think and act into simple methods anyone can use.
          </p>
          <div className="flex flex-wrap gap-2.5 mb-7">
            {[
              "Human-AI Interaction",
              "AI Optimization · Taboola",
              "Founder · Hastandart",
              "Innovation & AI · RUEC",
              "B.A. Psychology & Business · Reichman",
            ].map((role) => (
              <span key={role} className="px-4 py-2 text-sm rounded-xl" style={{ backgroundColor: "rgba(255,138,31,0.08)", color: "#FFC24D", fontFamily: "var(--font-inter)", fontWeight: 500, border: "1px solid rgba(255,138,31,0.2)" }}>
                {role}
              </span>
            ))}
          </div>
          <a href="https://www.linkedin.com/in/shani-koren-hastandart" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-semibold" style={{ color: "#FF8A1F", fontFamily: "var(--font-inter)", fontSize: 15 }}>
            <Linkedin size={17} /> Connect with me on LinkedIn
          </a>
        </div>
      </section>

      {/* COMMUNITY */}
      {WHATSAPP_URL && (
        <section className="py-10 px-6" style={{ backgroundColor: "#0C0C11" }}>
          <div className="max-w-2xl mx-auto rounded-3xl p-7 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left"
            style={{ background: "rgba(255,106,26,0.05)", border: "1px solid rgba(255,138,31,0.28)" }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #FF6A1A 0%, #FFB347 100%)" }}>
              <MessageCircle size={22} color="#0C0C11" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-white mb-1" style={{ fontFamily: "var(--font-outfit)", fontSize: 19 }}>There is a community behind this.</h3>
              <p className="text-sm" style={{ color: "#9A9AA8", fontFamily: "var(--font-inter)" }}>People trying the same things, cheering each other on. You are welcome to join us.</p>
            </div>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
              className="flex-shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all hover:-translate-y-0.5"
              style={{ border: "1.5px solid rgba(255,138,31,0.55)", color: "#FF8A1F", fontFamily: "var(--font-inter)", fontSize: 15 }}>
              Join on WhatsApp
            </a>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="pt-10 pb-10 px-6 text-center" style={{ backgroundColor: "#0C0C11", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <p className="font-black mb-4" style={{
          fontFamily: "var(--font-outfit)", fontSize: "clamp(44px, 12vw, 96px)", lineHeight: 0.9, letterSpacing: "-0.04em",
          background: "linear-gradient(135deg, #FF6A1A 0%, #FFB347 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextFillColor: "transparent",
        }}>{SITE.name}</p>
        <p className="text-xs" style={{ color: "#7A7A88", fontFamily: "var(--font-inter)" }}>
          Created by Shani Koren. A {SITE.parentBrand} project. 2026.
        </p>
      </footer>
    </main>
  );
}
