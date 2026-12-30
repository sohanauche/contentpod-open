// Free AI services, tried in order. If one is busy, out of free quota or down, the next one answers.
// Every service here speaks the same "OpenAI-compatible" format, so adding or swapping one is a single entry.
// A service is skipped if its key isn't set. Model names can be changed in Vercel settings without touching code.

export const PROVIDERS = [
  { name: "groq", url: "https://api.groq.com/openai/v1/chat/completions", keyVar: "GROQ_API_KEY", modelVar: "GROQ_MODEL", model: "openai/gpt-oss-120b" },
  { name: "cerebras", url: "https://api.cerebras.ai/v1/chat/completions", keyVar: "CEREBRAS_API_KEY", modelVar: "CEREBRAS_MODEL", model: "gpt-oss-120b" },
  { name: "openrouter", url: "https://openrouter.ai/api/v1/chat/completions", keyVar: "OPENROUTER_API_KEY", modelVar: "OPENROUTER_MODEL", model: "openrouter/free" }
];

export async function complete(messages, { maxTokens = 2000, temperature = 0.8, json = false, env = process.env, fetchImpl = fetch, timeoutMs = 40000 } = {}) {
  const errors = [];
  for (const p of PROVIDERS) {
    const key = env[p.keyVar];
    if (!key) continue;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const body = { model: env[p.modelVar] || p.model, messages, max_tokens: maxTokens, temperature };
      if (/gpt-oss/.test(body.model)) {
        // These models think before answering. Keep that short and leave room for the answer.
        body.reasoning_effort = "low";
        body.max_tokens = maxTokens + 800;
      }
      if (json && p.name !== "openrouter") body.response_format = { type: "json_object" };
      const headers = { "Content-Type": "application/json", Authorization: `Bearer ${key}` };
      if (p.name === "openrouter") { headers["HTTP-Referer"] = env.APP_URL || "https://contentpod.app"; headers["X-Title"] = "ContentPod"; }
      const r = await fetchImpl(p.url, { method: "POST", headers, body: JSON.stringify(body), signal: ctl.signal });
      if (!r.ok) { errors.push(`${p.name}: HTTP ${r.status}`); continue; }
      const data = await r.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) { errors.push(`${p.name}: empty reply`); continue; }
      return { text, provider: p.name };
    } catch (e) {
      errors.push(`${p.name}: ${e.name === "AbortError" ? "timed out" : e.message}`);
    } finally {
      clearTimeout(timer);
    }
  }
  const err = new Error(errors.length ? "All AI services failed: " + errors.join("; ") : "No AI service keys are set.");
  err.details = errors;
  throw err;
}
