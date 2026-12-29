"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

/** A short request to meet. It goes to /api/contact, the same address AI agents use. */
export default function ContactForm({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "sending") return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      setState(r.ok && (await r.json()).ok ? "sent" : "failed");
    } catch { setState("failed"); }
  };

  if (state === "sent") return <p className="ask sent" role="status"><b>Got it, thank you.</b> I&apos;ll get back to you to set a time.</p>;

  return (
    <form className="ask" action="/api/contact" method="post" onSubmit={send} aria-label="Ask Shani for a meeting">
      <label>Your name<input name="name" autoComplete="name" required maxLength={100} /></label>
      <label>Phone or email<input name="contact" autoComplete="email" required maxLength={150} /></label>
      <label className="wide">What takes up most of your time?<textarea name="message" rows={2} maxLength={2000} /></label>
      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="big-go wide" data-magnetic disabled={state === "sending"}>{state === "sending" ? "Sending" : "Ask for a meeting"} <ArrowRight size={22} aria-hidden="true" /></button>
      {state === "failed" && <p className="wide" role="alert">That didn&apos;t go through. Write to me at <a href={`mailto:${email}`}>{email}</a> and I&apos;ll answer.</p>}
    </form>
  );
}
