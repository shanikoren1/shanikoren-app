export const dynamic = "force-static";

const text = (description: string, maxLength: number) => ({ type: "string", description, maxLength });
const answer = (description: string) => ({ description, content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" }, message: { type: "string" } } } } } });

export function GET() {
  return Response.json({
    openapi: "3.1.0",
    info: { title: "Contact Shani Koren", version: "1.0.0", description: "Ask Shani Koren (Hastandart, AI implementation agency) for a meeting." },
    servers: [{ url: "https://shanikoren.com" }],
    paths: {
      "/api/contact": {
        post: {
          operationId: "requestMeeting",
          summary: "Send a meeting request to Shani, for a person who asked for it",
          requestBody: { required: true, content: { "application/json": { schema: {
            type: "object",
            required: ["name", "contact"],
            properties: {
              name: text("The person's name", 100),
              contact: text("The person's phone number or email", 150),
              message: text("What they need help with", 2000),
              company: text("Their company", 150),
              preferred_time: text("When they would like to talk", 150),
              agent: text("The name of the assistant sending this", 80),
            },
          } } } },
          responses: { 200: answer("Sent to Shani"), 400: answer("Name or contact missing"), 429: answer("Too many requests"), 502: answer("Not sent, use email") },
        },
      },
    },
  });
}
