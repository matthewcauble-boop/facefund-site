// Face Fund site Worker: serves the static site and answers Sera's chat at POST /api/sera.
// The Anthropic key lives only here, as the Worker secret ANTHROPIC_API_KEY (`npx wrangler secret put ANTHROPIC_API_KEY`).
// Without the secret the endpoint answers 503 and the page falls back to its built-in sums.
import Anthropic from "@anthropic-ai/sdk";
import { SERA_RULES } from "./sera-rules.js";

const MODEL = "claude-sonnet-5-5";
const TOOLS = [
  { name: "set_amount", description: "Change how much she sets aside each pay period.",
    input_schema: { type: "object", properties: { amount: { type: "number" } }, required: ["amount"] } },
  { name: "set_goal_date", description: "Move the date she wants a big goal by. months_from_now is counted from today; use null for no date.",
    input_schema: { type: "object", properties: { goal: { type: "string" }, months_from_now: { type: ["number", "null"] } }, required: ["goal", "months_from_now"] } },
  { name: "change_treatment", description: "Change how often a routine treatment happens (every_months 1 to 12), or remove it from the routine with every_months 0.",
    input_schema: { type: "object", properties: { treatment: { type: "string" }, every_months: { type: "number" } }, required: ["treatment", "every_months"] } },
  { name: "add_savings", description: "Add a one-time amount to what she has already saved, such as a bonus or tax refund.",
    input_schema: { type: "object", properties: { amount: { type: "number" } }, required: ["amount"] } },
];

// best-effort limiter per Worker instance: enough to stop a runaway page, not a determined abuser
const hits = new Map();
function limited(ip) {
  const now = Date.now(), win = 10 * 60 * 1000, max = 40;
  const list = (hits.get(ip) || []).filter((t) => now - t < win);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function sera(request, env) {
  if (request.method !== "POST") return json({ error: "method" }, 405);
  if (!env.ANTHROPIC_API_KEY || env.SERA_OFF === "1") return json({ error: "not_configured" }, 503);
  const origin = request.headers.get("origin"), host = new URL(request.url).host;
  if (origin && new URL(origin).host !== host) return json({ error: "origin" }, 403);
  if (limited(request.headers.get("cf-connecting-ip") || "unknown")) return json({ error: "rate_limited" }, 429);

  let body;
  try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400); }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-24) : [];
  const plan = JSON.stringify(body.plan || {});
  if (!messages.length || messages[0].role !== "user" || plan.length > 12000 || JSON.stringify(messages).length > 40000) return json({ error: "bad_request" }, 400);
  if (!messages.every((m) => (m.role === "user" || m.role === "assistant") && (typeof m.content === "string" || Array.isArray(m.content)))) return json({ error: "bad_request" }, 400);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 2000,
      output_config: { effort: "low" },          // chat replies: quick, short
      system: SERA_RULES + "\n\nCURRENT PLAN (her live numbers; a tool result's plan_now replaces it):\n" + plan,
      tools: TOOLS,
      messages,
    });
    if (msg.stop_reason === "refusal") return json({ stop_reason: "end_turn", content: [{ type: "text", text: "That one's outside my lane. | Ask me about your numbers or timeline and I'll run the math. || What's my next visit? | How could I get there sooner?" }] });
    return json({ stop_reason: msg.stop_reason, content: msg.content });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json({ error: "rate_limited" }, 429);
    if (err instanceof Anthropic.AuthenticationError) return json({ error: "not_configured" }, 503);
    if (err instanceof Anthropic.APIError) return json({ error: "upstream", status: err.status }, 502);
    return json({ error: "upstream" }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/sera") return sera(request, env);
    return env.ASSETS.fetch(request);
  },
};
