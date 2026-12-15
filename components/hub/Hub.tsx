import { MessageCircle, Users, Flame, Compass, ArrowRight, Linkedin } from "lucide-react";
import { SITE, WHATSAPP_URL } from "../../lib/config";

const CORAL = "#FF6F91";
const ORANGE = "#FF8A1F";
const AMBER = "#FFC24D";

const DOORS = [
  {
    href: "/connect",
    label: "Connect",
    accent: CORAL,
    grad: "linear-gradient(135deg, #FF6F91 0%, #FFB347 100%)",
    icon: Users,
    line: "Turn any gathering into a real conversation.",
    desc: "A question game for any group, on one phone.",
    enter: "Start the questions",
  },
  {
    href: "/habits",
    label: "Habits",
    accent: ORANGE,
    grad: "linear-gradient(135deg, #FF6A1A 0%, #FFB347 100%)",
    icon: Flame,
    line: "Become the person you are deciding to be.",
    desc: "A 3-week sprint for two habits that matter.",
    enter: "Begin your sprint",
  },
  {
    href: "/decide",
    label: "Decide",
    accent: AMBER,
    grad: "linear-gradient(135deg, #FFB347 0%, #FFD98C 100%)",
    icon: Compass,
    line: "Make the hard choice with a clear head.",
    desc: "A simple way to weigh a real decision.",
    enter: "Think it through",
  },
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

      {/* ABOUT — personal brand (top of page) */}
      <section className="pt-28 pb-8 px-6" style={{ backgroundColor: "#0C0C11" }}>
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

      {/* THREE DOORS */}
      <section id="paths" className="pt-2 pb-16 px-6" style={{ backgroundColor: "#0C0C11" }} aria-label="The three paths">
        <div className="max-w-5xl mx-auto mb-7 text-center">
          <span className="mono-label" style={{ color: "rgba(255,255,255,0.55)" }}>Become · pick a path</span>
        </div>
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-5">
          {DOORS.map((d) => {
            const Icon = d.icon;
            return (
              <a key={d.href} href={d.href}
                aria-label={`${d.label}. ${d.line} ${d.desc}`}
                className="group relative rounded-3xl p-7 flex flex-col transition-all duration-300 hover:-translate-y-1.5"
                style={{ background: "linear-gradient(160deg, #17171F 0%, #121219 100%)", border: `1px solid ${d.accent}33` }}>
                <div aria-hidden="true" className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6" style={{ background: d.grad, boxShadow: `0 10px 30px ${d.accent}40` }}>
                  <Icon size={26} color="#0C0C11" />
                </div>
                <span className="mono-label mb-2" style={{ color: d.accent }}>{d.label}</span>
                <h2 className="font-black mb-2.5" style={{ fontFamily: "var(--font-outfit)", fontSize: 24, lineHeight: 1.12, letterSpacing: "-0.02em", color: "#fff" }}>
                  {d.line}
                </h2>
                <p className="text-sm leading-relaxed mb-6 flex-1" style={{ color: "#A6A6B2", fontFamily: "var(--font-inter)" }}>
                  {d.desc}
                </p>
                <span className="inline-flex items-center gap-2 font-semibold" style={{ color: d.accent, fontFamily: "var(--font-inter)", fontSize: 15 }}>
                  {d.enter}
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </span>
              </a>
            );
          })}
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
