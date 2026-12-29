import { FORMSPREE_URL, EMAIL } from "../../../lib/config";

/**
 * Requests to meet Shani: from the form on the home page, and from AI agents that act for a person.
 * GET explains how to use it. POST sends the details to Shani's business inbox.
 */
const HELP = {
  what: "Ask Shani Koren (Hastandart, AI implementation agency) for a meeting on behalf of a person.",
  how: "POST JSON to this address. Send it only when the person asked you to, with details they agreed to share.",
  fields: {
    name: "required, the person's name",
    contact: "required, the person's phone number or email",
    message: "optional, what they need help with",
    company: "optional",
    preferred_time: "optional, when they would like to talk",
    agent: "the name of the assistant, if one is sending this",
  },
};

const LIMITS = { name: 100, contact: 150, message: 2000, company: 150, preferred_time: 150, agent: 80 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\d\s.-]{7,25}$/;

// A light brake on repeats. It lives in memory, so it resets when the server does.
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.set(ip, [...times, now]);
  return times.length >= 5;
}

export function GET() {
  return Response.json(HELP);
}

export async function POST(request: Request) {
  // Without JavaScript the browser posts a plain form and needs a page back, not JSON.
  const plainForm = !request.headers.get("content-type")?.includes("json");
  const reply = (status: number, body: { ok: boolean; message: string }) =>
    plainForm
      ? new Response(body.message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } })
      : Response.json(status === 400 ? { ...body, help: HELP } : body, { status });

  let raw: Record<string, unknown>;
  try {
    raw = plainForm ? Object.fromEntries(await request.formData()) : await request.json();
    if (!raw || typeof raw !== "object") throw new Error();
  } catch {
    return reply(400, { ok: false, message: "Send the details as JSON." });
  }

  // Only bots fill the hidden field. Say thanks and send nothing.
  if (raw.website) return reply(200, { ok: true, message: "Thank you." });

  const f = Object.fromEntries(
    Object.entries(LIMITS).map(([k, max]) => [k, typeof raw[k] === "string" ? (raw[k] as string).trim().slice(0, max) : ""])
  ) as Record<keyof typeof LIMITS, string>;
  f.name = f.name.replace(/\s+/g, " ");
  const isEmail = EMAIL_RE.test(f.contact);
  if (!f.name || !(isEmail || PHONE_RE.test(f.contact))) {
    return reply(400, { ok: false, message: "A name and a phone number or email are needed." });
  }
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown")) {
    return reply(429, { ok: false, message: `Too many requests. Please write to ${EMAIL}.` });
  }

  try {
    const sent = await fetch(FORMSPREE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: `Meeting request: ${f.name}`,
        ...(isEmail && { email: f.contact }),
        Name: f.name,
        Contact: f.contact,
        "What they need": f.message || "Not said",
        Company: f.company || "Not said",
        "Preferred time": f.preferred_time || "Not said",
        "Sent by": f.agent ? `AI assistant (${f.agent})` : "The form on shanikoren.com",
      }),
      signal: AbortSignal.timeout(9000),
    });
    if (!sent.ok) throw new Error(`Formspree ${sent.status}`);
    return reply(200, { ok: true, message: "Thank you. Shani got the details and will get back to set a time." });
  } catch (e) {
    console.error("Contact error:", e);
    return reply(502, { ok: false, message: `The request did not go through. Please write to ${EMAIL}.` });
  }
}
