import { Fragment } from "react";
import { ArrowRight, ArrowUpRight, Linkedin, Mail, MessageCircle, Phone } from "lucide-react";
import { SITE, WHATSAPP_URL, PORTRAIT, STAGE_PHOTO, PHONE, EMAIL } from "../../lib/config";
import { PATHS } from "../../lib/paths";
import Motion from "../motion/Motion";
import { BridgeDemo, ConnectDemo, HabitsDemo, DecideDemo, RoomDemo } from "./Demos";
import "./hub.css";

const SCENES = [
  {
    ...PATHS[0],
    title: "Turn the room into a real conversation.",
    body: "Pass one phone around. Each turn asks someone a warm question, and the questions open up as you go.",
    needs: "Two people or more. No sign up.",
    Demo: ConnectDemo,
  },
  {
    ...PATHS[1],
    title: "Become someone who shows up.",
    body: "Choose two habits and keep them for three weeks, with people who cheer you on.",
    needs: "Free. Takes two minutes to set up.",
    Demo: HabitsDemo,
  },
  {
    ...PATHS[2],
    title: "Find the choice you can stand behind.",
    body: "Name your options and the three things you will not compromise on. See which one holds.",
    needs: "Four short steps, on your own.",
    Demo: DecideDemo,
  },
];

const LINKEDIN = "https://www.linkedin.com/in/shani-koren-hastandart";
// Shani's AI agency: implementation and AI workshops for companies
const HASTANDART_URL = "https://hastandart.com";

const ROLES = [
  ["AI Optimization", "Taboola"],
  ["Founder", "Hastandart"],
  ["Innovation & AI", "RUEC"],
  ["B.A. Psychology & Business", "Reichman University"],
];

const css = (vars: Record<string, string>) => vars as React.CSSProperties;

/** The edge between two sections: the next ridge of the climb, with a paler one behind it. */
function Ridge() {
  return (
    <svg className="ridge" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true">
      <path className="far" d="M0 150V96L130 58 210 78 360 22 450 60 560 44 700 98 850 40 930 66 1060 14 1180 70 1290 48 1440 92V150Z" />
      <path className="near" d="M0 151V120L90 104 200 126 330 78 420 108 540 92 660 132 800 100 905 118 1040 66 1130 104 1250 90 1350 122 1440 108V151Z" />
    </svg>
  );
}

export default function Hub() {
  return (
    <main className="hub">
      <Motion />
      <a href="#paths" className="skip">Skip to the three paths</a>

      <header className="top">
        <a href="/" className="brand" aria-label="Become home"><img src="/logo-mark.webp" alt="" width={34} height={34} /><span>Become</span></a>
        <nav aria-label="On this page">
          <a href="#paths">The three paths</a>
          <a href="#ai">AI for teams</a>
          <a href="#shani">Meet Shani</a>
          <a href="#talk">Let&apos;s talk</a>
          {WHATSAPP_URL && <a href="#community">Community</a>}
        </nav>
      </header>

      {/* HERO: the word rises behind the peak, the pointer is the light */}
      <section className="hero" data-lantern>
        <div className="stage">
          <div className="sky" aria-hidden="true" />
        </div>
        <div className="dusk" aria-hidden="true" />
        <div className="stage front">
          <h1>Become</h1>
          <div className="peak" aria-hidden="true" />
        </div>

        <div className="hero-body">
          <p className="promise">I turned research into simple methods you can actually use.</p>
          <div id="paths" className="doors">
            {PATHS.map((p) => (
              <a key={p.id} href={p.href} className="door" data-door data-magnetic style={css({ "--c": p.color })}>
                <strong>{p.label}</strong>
                <span className="what">{p.what}</span>
                <span className="go"><span>{p.action}</span> <ArrowRight size={19} aria-hidden="true" /></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* THE CLIMB: each path rises over the one before it, and the light warms */}
      <div className="ascent">
        {/* An anchor on a pinned panel would jump to wherever it is pinned, so it gets its own marker. */}
        <span id="ai" className="marker" />
        <section className="scene predawn" data-scene data-tone="dark" style={css({ "--c": "var(--deep)" })} aria-labelledby="ai-title">
          <Ridge />
          <div className="scene-in">
            <div className="say">
              <p className="topic">AI for teams and organizations</p>
              <h2 id="ai-title">Let AI carry the busywork.</h2>
              <p>I&apos;m building an AI agency. I sit with your team, find the tasks that come back every day, and put AI to work on them.</p>
              <a href={HASTANDART_URL} className="big-go" data-magnetic>See how it works at Hastandart <ArrowRight size={22} aria-hidden="true" /></a>
            </div>
            <RoomDemo />
          </div>
        </section>
        <div className="run" style={css({ "--run": "190svh" })} />

        {/* WHO IS TALKING: Shani crosses from people to AI, before she explains the three paths */}
        <span id="shani" className="stop" />
        <section className="scene meet" data-scene data-tone="light" style={css({ "--c": "var(--cream)" })} aria-labelledby="shani-title">
          <Ridge />
          <div className="scene-in">
            <div className={PORTRAIT ? "me with-photo" : "me"}>
              {PORTRAIT && <img src={PORTRAIT} alt="Shani Koren" />}
              <h2 id="shani-title" className="lit"><span>I study people. </span><span>I work with AI. </span><span>I build the bridge between them.</span></h2>
              <p>I&apos;m Shani Koren. I turn research on how people think and act into simple methods anyone can use.</p>
            </div>
            <BridgeDemo />
          </div>
        </section>
        <div className="run" style={css({ "--run": "170svh" })} />

        <section id="talk" className="talk" data-scene data-tone="dark" style={css({ "--c": "var(--ink)" })} aria-labelledby="talk-title">
          <Ridge />
          <div className="talk-in">
            <figure className="stage-photo" data-progress data-reveal>
              <img src={STAGE_PHOTO.src} alt={STAGE_PHOTO.alt} loading="lazy" />
            </figure>
            <div className="talk-say">
              <h2 id="talk-title" data-reveal>Let&apos;s talk about your team.</h2>
              <p data-reveal>Tell me what takes up most of your day. We&apos;ll find a time to meet, and see what AI can take off your hands.</p>
              <div className="ways">
                {PHONE && <a href={`https://wa.me/${PHONE.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="way first" data-magnetic data-reveal><MessageCircle size={24} aria-hidden="true" /><span><b>WhatsApp me</b>{PHONE}</span></a>}
                {PHONE && <a href={`tel:${PHONE.replace(/[^+\d]/g, "")}`} className="way" data-magnetic data-reveal><Phone size={24} aria-hidden="true" /><span><b>Call me</b>{PHONE}</span></a>}
                <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Let's find a time to talk")}`} className={PHONE ? "way" : "way first"} data-magnetic data-reveal><Mail size={24} aria-hidden="true" /><span><b>Set a time with me</b>Write me an email</span></a>
                <a href={HASTANDART_URL} className="way" data-magnetic data-reveal><ArrowUpRight size={24} aria-hidden="true" /><span><b>See my AI work</b>hastandart.com</span></a>
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="way" data-magnetic data-reveal><Linkedin size={24} aria-hidden="true" /><span><b>Connect with me</b>LinkedIn</span></a>
              </div>
              <p className="langs" data-reveal>We can talk in Hebrew, English or Spanish.</p>
            </div>
            <dl className="roles">
              {ROLES.map(([role, place]) => (
                <div key={place} data-reveal>
                  <dt>{role}</dt>
                  <dd>{place === "Hastandart" ? <a href={HASTANDART_URL}>{place}</a> : place}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {SCENES.map(({ id, href, title, label, body, needs, action, color, Demo }) => (
          <Fragment key={id}>
          <section className="scene" data-scene data-tone="light" style={css({ "--c": color })} aria-labelledby={`${id}-title`}>
            <Ridge />
            <div className="scene-in">
              <div className="say">
                <p className="topic">{label}</p>
                <h2 id={`${id}-title`}>{title}</h2>
                <p>{body}</p>
                <a href={href} className="big-go" data-door data-magnetic>{action} <ArrowRight size={22} aria-hidden="true" /></a>
                <p className="needs">{needs}</p>
              </div>
              <Demo />
            </div>
          </section>
          <div className="run" style={css({ "--run": id === "habits" ? "170svh" : "130svh" })} />
          </Fragment>
        ))}

      </div>

      {/* THE TOP: the same mountain, now in full light */}
      {WHATSAPP_URL && (
        <section id="community" className="summit" data-progress data-tone="dark" style={css({ "--c": "var(--summit)" })}>
          <div className="summit-sky" aria-hidden="true" />
          <div className="summit-in" data-reveal>
            <h2>There is a community behind this.</h2>
            <p>People trying the same things, cheering each other on. You are welcome to join us.</p>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="light-btn" data-magnetic>
              <MessageCircle size={20} aria-hidden="true" /> Join on WhatsApp
            </a>
          </div>
        </section>
      )}

      <footer className="end">
        <nav aria-label="The three paths">
          {PATHS.map((p) => <a key={p.id} href={p.href} data-door style={css({ "--c": p.color })}>{p.label}</a>)}
        </nav>
        <p>Created by Shani Koren. A {SITE.parentBrand} project. 2026.</p>
      </footer>
    </main>
  );
}
