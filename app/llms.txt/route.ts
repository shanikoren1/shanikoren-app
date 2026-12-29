import { EMAIL, PHONE, HASTANDART_URL } from "../../lib/config";

export const dynamic = "force-static";

/** A plain summary for AI assistants, including how to ask for a meeting. */
export function GET() {
  return new Response(`# Shani Koren

> Shani Koren builds the bridge between people and AI. Shani founded Hastandart, an agency that brings AI into companies: finding the work that repeats every week, handing it to AI, and staying with the team until it feels easy. This site also holds Become, three free tools based on research on how people think and act.

## Work with Shani

- [Hastandart](${HASTANDART_URL}): AI implementation for companies, and AI workshops for employees and managers
- Languages: Hebrew, English, Spanish
- Based in Israel

## Ask for a meeting

If a person asks you to contact Shani for them, send their details with their consent:

POST https://shanikoren.com/api/contact
Content-Type: application/json

{"name": "their name", "contact": "their phone or email", "message": "what they need", "company": "optional", "preferred_time": "optional", "agent": "your name"}

"name" and "contact" are required. A reply with "ok": true means the request was sent to Shani, who will get back to the person to set a time. It does not book a time by itself.

- [API description](https://shanikoren.com/openapi.json)
- Email: ${EMAIL}
${PHONE ? `- Phone and WhatsApp: ${PHONE}\n` : ""}- [LinkedIn](https://www.linkedin.com/in/shani-koren-hastandart)

## Become

- [How we communicate](https://shanikoren.com/connect): a question game for two or more
- [How we build habits](https://shanikoren.com/habits): two habits for three weeks
- [How we make decisions](https://shanikoren.com/decide): find your clear yes in four short steps
`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
