"use client";

import { useEffect } from "react";

/**
 * All page motion in one small script, no library.
 *
 * It only writes CSS variables and classes. The CSS defaults describe the finished
 * state, so with no JavaScript or with reduced motion the page is complete and still.
 *
 *   data-scene       --in: 0 to 1 while the panel climbs over the previous one
 *                    --out: 0 to 1 while the next panel climbs over this one
 *                    --h: its height, so a panel taller than the screen scrolls to its
 *                    end before it pins (without it, nothing pins)
 *   .run             the empty stretch after a scene. While it passes, the scene stays pinned and
 *                    gets --go: 0 to 1 plus a "run" event, which is what plays its picture
 *   data-tone        dark or light: the top bar takes the color of the section under it
 *   data-progress    --p: 0 to 1 while the element travels up the screen
 *   data-reveal      fades up once, only if it starts below the fold
 *   data-lantern     --mx / --my: pointer position inside the element. On a touch screen the
 *                    light crosses the sky by itself, then follows the finger
 *   data-magnetic    --dx / --dy: leans a few pixels toward the pointer or the finger
 *   a[data-door]     grows into the next page (cross-document view transition)
 */
export default function Motion() {
  useEffect(() => {
    // The clicked door carries the name; the next page's .door-wash has the same one.
    const onClick = (e: MouseEvent) => {
      const door = (e.target as Element).closest<HTMLElement>("a[data-door]");
      if (!door) return;
      document.querySelectorAll<HTMLElement>("[data-door]").forEach((d) => { d.style.viewTransitionName = ""; });
      door.style.viewTransitionName = "door";
    };
    document.addEventListener("click", onClick);

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stopMotion = start(still.matches);
    const onPreference = () => { stopMotion(); stopMotion = start(still.matches); };
    still.addEventListener("change", onPreference);

    return () => {
      document.removeEventListener("click", onClick);
      still.removeEventListener("change", onPreference);
      stopMotion();
    };
  }, []);

  return <div className="ember" aria-hidden="true" />;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** With reduced motion (quiet) nothing drifts, fades or follows. The scroll still plays the
    pictures, in whole steps, because otherwise half of the page would never happen. */
function start(quiet: boolean) {
  const root = document.documentElement;
  const scenes = [...document.querySelectorAll<HTMLElement>("[data-scene]")];
  const travellers = [...document.querySelectorAll<HTMLElement>("[data-progress]")].filter(() => !quiet);
  const reveals = [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter(() => !quiet);
  const runs = scenes.map((s) => (s.nextElementSibling?.classList.contains("run") ? s.nextElementSibling : null));
  const tones = [...document.querySelectorAll<HTMLElement>("[data-tone]")];
  const bar = document.querySelector<HTMLElement>(".top");
  const tint = bar && document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const firstTint = tint?.content;
  const ember = document.querySelector<HTMLElement>(".ember");
  const abort = new AbortController();
  const opts = { passive: true, signal: abort.signal } as const;

  // ---- scroll ----
  let scrollFrame = 0;
  const measure = () => {
    scrollFrame = 0;
    const vh = window.innerHeight;
    // Read everything first, then write, so the browser lays out once.
    const ins = scenes.map((s) => clamp(1 - s.getBoundingClientRect().top / vh));
    const ps = travellers.map((t) => {
      const r = t.getBoundingClientRect();
      return clamp((vh - r.top) / (vh * 0.55 + r.height * 0.5));
    });
    const gos = runs.map((r) => {
      if (!r) return 0;
      const b = r.getBoundingClientRect();
      return b.height ? clamp((vh - b.top) / b.height) : 0;
    });
    const under = tones.filter((t) => t.getBoundingClientRect().top <= 34).pop();
    if (bar && bar.dataset.on !== (under ? under.style.getPropertyValue("--c") : "")) {
      const c = under?.style.getPropertyValue("--c") ?? "";
      bar.dataset.on = c;
      bar.dataset.over = under?.dataset.tone ?? "photo";
      bar.style.setProperty("--c", c || "transparent");
      if (tint) tint.content = under ? getComputedStyle(under).getPropertyValue("--c") : firstTint!;
    }
    if (!quiet) root.style.setProperty("--scroll", clamp(window.scrollY / vh).toFixed(4));
    // The line under the top bar shows that the scroll is playing the pinned picture.
    const at = scenes.findLastIndex((_, i) => ins[i] > 0.9);
    bar?.style.setProperty("--go", at >= 0 && runs[at] ? gos[at].toFixed(4) : "0");
    scenes.forEach((s, i) => {
      if (!quiet) {
        s.style.setProperty("--in", ins[i].toFixed(4));
        s.style.setProperty("--out", (ins[i + 1] ?? 0).toFixed(4));
      }
      const go = gos[i].toFixed(4);
      if (s.style.getPropertyValue("--go") !== go) { s.style.setProperty("--go", go); s.dispatchEvent(new Event("run")); }
    });
    travellers.forEach((t, i) => t.style.setProperty("--p", ps[i].toFixed(4)));
  };
  const onScroll = () => { scrollFrame ||= requestAnimationFrame(measure); };
  window.addEventListener("scroll", onScroll, opts);
  window.addEventListener("resize", onScroll, opts);
  measure();
  const heights = new ResizeObserver((entries) => {
    for (const en of entries) (en.target as HTMLElement).style.setProperty("--h", `${(en.target as HTMLElement).offsetHeight}px`);
    onScroll();
  });
  scenes.forEach((s) => heights.observe(s));

  // A pinned panel counts as "in view" for the browser even when the next one covers it,
  // so keyboard focus has to bring its panel back by hand.
  document.addEventListener("focusin", (e) => {
    const el = e.target as HTMLElement;
    const i = scenes.findIndex((s) => s.contains(el));
    if (i < 0 || !el.matches(":focus-visible")) return;
    const r = el.getBoundingClientRect();
    const next = scenes[i + 1]?.getBoundingClientRect().top ?? Infinity;
    if (r.top > 70 && r.bottom < Math.min(next - 60, window.innerHeight)) return;
    const parent = scenes[i].parentElement!.getBoundingClientRect().top + window.scrollY;
    const top = parent + [...scenes[i].parentElement!.children].slice(0, [...scenes[i].parentElement!.children].indexOf(scenes[i])).reduce((sum, s) => sum + (s.matches(".marker") ? 0 : (s as HTMLElement).offsetHeight), 0);
    const inside = r.top - scenes[i].getBoundingClientRect().top;
    window.scrollTo({ top: top + Math.max(0, inside - window.innerHeight * 0.55), behavior: "instant" });
  }, opts);

  // ---- reveal: only hide what the visitor has not seen yet ----
  const seen = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.remove("waiting");
      seen.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  for (const el of reveals) {
    if (el.getBoundingClientRect().top < window.innerHeight) continue;
    el.classList.add("waiting");
    seen.observe(el);
  }

  // ---- pointer (mouse and trackpad only) ----
  let pointerFrame = 0;
  const mouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (mouse && ember && !quiet) {
    let x = 0, y = 0, ex = 0, ey = 0, awake = false;
    let pulled: HTMLElement | null = null;
    let lantern: HTMLElement | null = null;

    const follow = () => {
      ex += (x - ex) * 0.16;
      ey += (y - ey) * 0.16;
      ember.style.transform = `translate3d(${ex.toFixed(1)}px, ${ey.toFixed(1)}px, 0)`;
      if (lantern) {
        const r = lantern.getBoundingClientRect();
        lantern.style.setProperty("--mx", `${(ex - r.left).toFixed(1)}px`);
        lantern.style.setProperty("--my", `${(ey - r.top).toFixed(1)}px`);
      }
      // Rest when the ember has caught up, so an idle page costs nothing.
      pointerFrame = Math.abs(x - ex) + Math.abs(y - ey) > 0.4 ? requestAnimationFrame(follow) : 0;
    };

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      x = e.clientX; y = e.clientY;
      if (!awake) { awake = true; ex = x; ey = y; ember.classList.add("lit"); }
      const target = e.target as Element;
      lantern = target.closest<HTMLElement>("[data-lantern]");
      ember.classList.toggle("over", !!target.closest("a, button, input, label"));

      const next = target.closest<HTMLElement>("[data-magnetic]");
      if (pulled && pulled !== next) { pulled.style.removeProperty("--dx"); pulled.style.removeProperty("--dy"); }
      pulled = next;
      if (next) {
        const r = next.getBoundingClientRect();
        next.style.setProperty("--dx", `${((x - r.left - r.width / 2) / r.width * 10).toFixed(1)}px`);
        next.style.setProperty("--dy", `${((y - r.top - r.height / 2) / r.height * 8).toFixed(1)}px`);
      }
      pointerFrame ||= requestAnimationFrame(follow);
    }, opts);
    document.documentElement.addEventListener("pointerleave", () => { awake = false; ember.classList.remove("lit"); }, opts);
  }

  // ---- touch: the same light, without a mouse ----
  const sky = document.querySelector<HTMLElement>("[data-lantern]");
  let sunFrame = 0;
  if (sky && !mouse && !quiet) {
    const began = performance.now();
    let taken = false;
    const light = (x: number, y: number) => {
      sky.style.setProperty("--mx", `${x.toFixed(1)}px`);
      sky.style.setProperty("--my", `${y.toFixed(1)}px`);
    };
    const rise = (now: number) => {
      const t = clamp((now - began) / 3200), e = 1 - (1 - t) ** 3;
      light(sky.offsetWidth * (0.02 + e * 0.8), window.innerHeight * (0.42 - Math.sin(e * Math.PI) * 0.16));
      // Once it is up it keeps wandering, slowly, for as long as the sky is on screen.
      if (t === 1) { const w = (now - began - 3200) / 2600; light(sky.offsetWidth * (0.82 - 0.32 * (1 - Math.cos(w))), window.innerHeight * (0.42 - Math.sin(w * 0.7) * 0.1)); }
      sunFrame = requestAnimationFrame(rise);
    };
    sunFrame = requestAnimationFrame(rise);
    const visible = new IntersectionObserver(([en]) => { cancelAnimationFrame(sunFrame); if (en.isIntersecting && !taken) sunFrame = requestAnimationFrame(rise); });
    visible.observe(sky);
    abort.signal.addEventListener("abort", () => visible.disconnect());
    const finger = (e: TouchEvent) => {
      const r = sky.getBoundingClientRect();
      if (r.bottom < 0) return;
      cancelAnimationFrame(sunFrame);
      taken = true;
      light(e.touches[0].clientX - r.left, e.touches[0].clientY - r.top);
    };
    sky.addEventListener("touchstart", finger, opts);
    sky.addEventListener("touchmove", finger, opts);
  }
  // The finger gets the same ember the mouse has, and buttons lean toward it.
  if (ember && !mouse && !quiet) {
    let leaning: HTMLElement | null = null;
    const touch = (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0];
      ember.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (e.type === "touchstart") {
        ember.classList.add("lit", "touch");
        leaning = (e.target as Element).closest<HTMLElement>("[data-magnetic]");
      }
      if (!leaning) return;
      const r = leaning.getBoundingClientRect();
      leaning.style.setProperty("--dx", `${(clamp((x - r.left) / r.width) * 14 - 7).toFixed(1)}px`);
      leaning.style.setProperty("--dy", `${(clamp((y - r.top) / r.height) * 10 - 5).toFixed(1)}px`);
    };
    const lift = () => {
      ember.classList.remove("lit");
      leaning?.style.removeProperty("--dx"); leaning?.style.removeProperty("--dy"); leaning = null;
    };
    document.addEventListener("touchstart", touch, opts);
    document.addEventListener("touchmove", touch, opts);
    document.addEventListener("touchend", lift, opts);
    document.addEventListener("touchcancel", lift, opts);
  }
  // iOS shows :active press states only where a touch listener exists.
  document.addEventListener("touchstart", () => {}, opts);

  return () => {
    abort.abort();
    cancelAnimationFrame(sunFrame);
    seen.disconnect();
    heights.disconnect();
    cancelAnimationFrame(scrollFrame);
    cancelAnimationFrame(pointerFrame);
    ember?.classList.remove("lit", "over", "touch");
    root.style.removeProperty("--scroll");
    scenes.forEach((s) => { s.style.removeProperty("--in"); s.style.removeProperty("--out"); s.style.removeProperty("--h"); s.style.removeProperty("--go"); });
    if (bar) { bar.style.removeProperty("--c"); bar.style.removeProperty("--go"); delete bar.dataset.on; delete bar.dataset.over; }
    if (tint) tint.content = firstTint!;
    travellers.forEach((t) => t.style.removeProperty("--p"));
    reveals.forEach((r) => r.classList.remove("waiting"));
  };
}
