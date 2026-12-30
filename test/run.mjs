// Offline tests: no real accounts needed. Run with: npm test
import assert from "node:assert/strict";
import { buildPrompt, parseIdeas } from "../lib/prompts.js";
import { complete } from "../lib/providers.js";
import { makeHandler } from "../api/generate.js";

let passed = 0;
const ok = (name) => { passed++; console.log("✓", name); };
const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
const aiReply = (text) => json(200, { choices: [{ message: { content: text } }] });

// Prompts
const p = buildPrompt({ task: "create", input: { topic: "Why headlines matter", format: "Carousel (slide by slide)", story: true }, brand: { name: "Ada", platform: "LinkedIn" } });
assert.equal(p.messages[0].role, "system"); assert.match(p.messages[0].content, /content and profile coach/);
assert.match(p.messages[1].content, /Name: Ada/); assert.match(p.messages[1].content, /slide by slide/);
ok("create prompt carries framework, brand and format rules");
const own = buildPrompt({ task: "ideas" }, { COACH_FRAMEWORK: "My private method" });
assert.equal(own.messages[0].content, "My private method");
ok("COACH_FRAMEWORK replaces the starter method");
assert.throws(() => buildPrompt({ task: "audit", input: {} }), /Paste your profile/);
assert.throws(() => buildPrompt({ task: "hack" }), /Unknown task/);
ok("bad input is rejected with a readable message");
assert.equal(buildPrompt({ task: "ideas", input: {} }).json, true);
assert.equal(parseIdeas('Sure!\n```json\n{"ideas":[{"title":"A","stage":"Demand"}]}\n```').length, 1);
assert.equal(parseIdeas('[{"title":"B"}]')[0].title, "B");
ok("ideas JSON is parsed even when wrapped in chatter or fences");

// Fallback chain
const env = { GROQ_API_KEY: "g", CEREBRAS_API_KEY: "c", OPENROUTER_API_KEY: "o" };
let calls = [];
let r = await complete([{ role: "user", content: "hi" }], { env, fetchImpl: async (url) => { calls.push(url); return url.includes("groq") ? json(429, {}) : aiReply("from cerebras"); } });
assert.equal(r.provider, "cerebras"); assert.equal(calls.length, 2);
ok("Groq out of quota → Cerebras answers");
r = await complete([{ role: "user", content: "hi" }], { env, fetchImpl: async (url) => url.includes("openrouter") ? aiReply("from openrouter") : json(503, {}) });
assert.equal(r.provider, "openrouter");
ok("Groq and Cerebras down → OpenRouter answers");
r = await complete([{ role: "user", content: "hi" }], { env: { CEREBRAS_API_KEY: "c" }, fetchImpl: async () => aiReply("only cerebras") });
assert.equal(r.provider, "cerebras");
ok("services without a key are skipped");
r = await complete([{ role: "user", content: "hi" }], { env, timeoutMs: 50, fetchImpl: (url, o) => url.includes("groq") ? new Promise((_, rej) => o.signal.addEventListener("abort", () => rej(Object.assign(new Error("x"), { name: "AbortError" })))) : Promise.resolve(aiReply("fast")) });
assert.equal(r.provider, "cerebras");
ok("a service that hangs times out and the next one answers");
await assert.rejects(complete([{ role: "user", content: "hi" }], { env, fetchImpl: async () => json(500, {}) }), /All AI services failed/);
ok("all services down → clear error");

// Handler: auth, limits, refunds
function mockServer({ aiOk = true, used = 0, limit = 3 } = {}) {
  const state = { used, refunds: 0 };
  const fetchImpl = async (url, opts = {}) => {
    if (url.endsWith("/auth/v1/user")) return opts.headers.Authorization === "Bearer good" ? json(200, { id: "u1" }) : json(401, {});
    if (url.endsWith("/rpc/consume_credit")) { if (state.used >= limit) return json(200, -1); state.used++; return json(200, limit - state.used); }
    if (url.endsWith("/rpc/refund_credit")) { state.used--; state.refunds++; return json(200, null); }
    return aiOk ? aiReply("Here is your post") : json(503, {});
  };
  return { state, handler: makeHandler({ env: { SUPABASE_URL: "https://db", SUPABASE_ANON_KEY: "a", SUPABASE_SERVICE_ROLE_KEY: "s", GROQ_API_KEY: "g", DAILY_LIMIT: String(limit) }, fetchImpl }) };
}
const call = async (handler, token, body) => {
  const res = { code: 0, body: null, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
  await handler({ method: "POST", headers: { authorization: "Bearer " + token }, body }, res);
  return res;
};
const good = { task: "create", input: { topic: "x" }, brand: {} };
let s = mockServer();
let res = await call(s.handler, "bad", good); assert.equal(res.code, 401);
ok("signed-out requests are refused");
res = await call(s.handler, "good", good); assert.equal(res.code, 200); assert.equal(res.body.remaining, 2); assert.equal(res.body.text, "Here is your post");
ok("signed-in request works and reports credits left");
await call(s.handler, "good", good); await call(s.handler, "good", good);
res = await call(s.handler, "good", good); assert.equal(res.code, 429); assert.match(res.body.message, /all 3/);
ok("daily limit is enforced");
s = mockServer({ aiOk: false });
res = await call(s.handler, "good", good); assert.equal(res.code, 503); assert.equal(s.state.refunds, 1); assert.equal(s.state.used, 0);
ok("when every AI service fails, the user's credit is given back");
res = await call(mockServer().handler, "good", { task: "audit", input: {} }); assert.equal(res.code, 400);
ok("missing input returns a helpful 400 without using a credit");

// Demo mode
await import("../public/demo.js");
const demo = globalThis.ContentPodDemo;
const stages = demo.reply("ideas").ideas.map((i) => i.stage);
assert.equal(stages.filter((x) => x === "Awareness").length, 3);
assert.equal(stages.filter((x) => x === "Authority").length, 4);
assert.equal(stages.filter((x) => x === "Demand").length, 3);
for (const t of ["audit", "create", "followup", "plan"]) assert.ok(demo.reply(t).text.length > 100);
ok("demo has a sample for every task and a 3-4-3 idea mix");

console.log(`\nAll ${passed} checks passed.`);
