import { Fragment } from "react";
import { ArrowRight, Linkedin, Mail, MessageCircle, Phone } from "lucide-react";
import { SITE, WHATSAPP_URL, PORTRAIT, STAGE_PHOTO, PHONE, EMAIL, HASTANDART_URL } from "../../lib/config";
import { PATHS } from "../../lib/paths";
import Motion from "../motion/Motion";
import { ConnectDemo, HabitsDemo, DecideDemo, RoomDemo } from "./Demos";
import ContactForm from "./ContactForm";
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

/** The edge between AI and Shani: two hills and a light bridge that draws itself with the scroll. */
function Bridge() {
  return (
    <svg className="bridge" data-progress viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g className="cables" fill="none" strokeLinecap="round">
        <path className="draw" pathLength={1} d="M340 160Q450 130 520 44Q720 220 920 44Q990 130 1100 160" />
        <path className="posts" d="M520 240V44M920 240V44" />
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
          const t = n / 10, x = 520 + 400 * t, u = (x - 440) / 560;
          return <path key={n} className="hanger" style={css({ "--at": String(t) })} d={`M${x} ${(44 + 352 * t * (1 - t)).toFixed(1)}V${(168 - 40 * u * (1 - u)).toFixed(1)}`} />;
        })}
        <path className="draw deck" pathLength={1} d="M436 169Q720 148 1004 169" />
      </g>
      <path className="hills" d="M-2000 340V130L-420 84 -210 142 0 104 150 150 290 122 440 166 500 252 610 290 720 300 830 290 940 252 1000 166 1140 126 1290 152 1440 98 1640 144 1850 90 3440 134V340Z" />
      <circle className="spark" r="9" />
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
          <a href="#ai">AI for teams</a>
          <a href="#shani" className="key">Meet Shani</a>
          <a href="#projects">My projects</a>
          {WHATSAPP_URL && <a href="#community">Community</a>}
          <a href="#talk" className="key">Let&apos;s talk</a>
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

        {/* THE BRIDGE: it draws itself while the page moves from AI to Shani, and leads to the agency */}
        <section id="shani" className="talk shani" data-scene data-tone="light" style={css({ "--c": "var(--cream)" })} aria-labelledby="shani-title">
          <Bridge />
          <div className="talk-in">
            {PORTRAIT && <img className="portrait" src={PORTRAIT} alt="Shani Koren" data-reveal />}
            <div className="talk-say">
              <h2 id="shani-title" data-reveal>I build the bridge between people and AI.</h2>
              <p data-reveal>I&apos;m Shani Koren. At Hastandart, my AI agency, I find the work that repeats every week, hand it to AI, and stay with your team until it feels easy. You get your time back.</p>
              <div className="calls">
                <a href={HASTANDART_URL} className="big-go agency" data-magnetic>Visit my AI agency <ArrowRight size={24} aria-hidden="true" /></a>
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="big-go linkedin" data-magnetic><Linkedin size={22} aria-hidden="true" /> See my LinkedIn</a>
              </div>
            </div>
          </div>
        </section>

        <section className="talk work" data-scene data-tone="dark" style={css({ "--c": "var(--ink)" })} aria-labelledby="projects-title">
          <Ridge />
          <div className="work-in">
            <figure className="stage-photo" data-progress data-reveal>
              <img src={STAGE_PHOTO.src} alt={STAGE_PHOTO.alt} loading="lazy" />
            </figure>
            <dl className="roles">
              {ROLES.map(([role, place]) => (
                <div key={place} data-reveal>
                  <dt>{role}</dt>
                  <dd>{place === "Hastandart" ? <a href={HASTANDART_URL}>{place}</a> : place}</dd>
                </div>
              ))}
            </dl>
            <div id="projects" className="projects">
              <h2 id="projects-title" data-reveal>My projects</h2>
              <p data-reveal>Let&apos;s focus on the important stuff.</p>
            </div>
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

      {/* THE LAST WORD: how to reach her */}
      <section id="talk" className="talk" data-tone="dark" style={css({ "--c": "var(--ink)" })} aria-labelledby="talk-title">
        <Ridge />
        <div className="talk-in">
          <div className="talk-say">
            <h2 id="talk-title" data-reveal>Let&apos;s find a time to talk.</h2>
            <p data-reveal>Tell me what takes up most of your time, and I&apos;ll get back to you. Hebrew, English or Spanish, whatever is comfortable.</p>
            <div className="ways">
              {PHONE && <a href={`https://wa.me/${PHONE.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="way" data-magnetic><MessageCircle size={20} aria-hidden="true" /> WhatsApp</a>}
              {PHONE && <a href={`tel:${PHONE.replace(/[^+\d]/g, "")}`} className="way" data-magnetic><Phone size={20} aria-hidden="true" /> Call</a>}
              <a href={`mailto:${EMAIL}`} className="way" data-magnetic><Mail size={20} aria-hidden="true" /> Email</a>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="way" data-magnetic><Linkedin size={20} aria-hidden="true" /> LinkedIn</a>
            </div>
          </div>
          <ContactForm email={EMAIL} />
        </div>
      </section>

      <footer className="end">
        <nav aria-label="The three paths">
          {PATHS.map((p) => <a key={p.id} href={p.href} data-door style={css({ "--c": p.color })}>{p.label}</a>)}
        </nav>
        <p>Created by Shani Koren. A {SITE.parentBrand} project. 2026.</p>
      </footer>
    </main>
  );
}
