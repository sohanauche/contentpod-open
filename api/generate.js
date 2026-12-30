import { buildPrompt, parseIdeas } from "../lib/prompts.js";
import { complete } from "../lib/providers.js";
import { getUser, rpc } from "../lib/supabase.js";

export function makeHandler({ env = process.env, fetchImpl = fetch } = {}) {
  const deps = { env, fetchImpl };
  return async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({ error: "method", message: "Use POST." });

    const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    let user;
    try { user = await getUser(token, deps); } catch { user = null; }
    if (!user) return res.status(401).json({ error: "auth", message: "Please sign in again." });

    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }

    let built;
    try { built = buildPrompt(body || {}, env); }
    catch (e) { return res.status(400).json({ error: "input", message: e.message }); }

    const limit = Math.max(1, parseInt(env.DAILY_LIMIT || "10", 10));
    let remaining;
    try { remaining = await rpc("consume_credit", { uid: user.id, daily_limit: limit }, deps); }
    catch { return res.status(503).json({ error: "db", message: "We couldn't reach the database. Try again in a minute." }); }
    if (typeof remaining !== "number" || remaining < 0) {
      return res.status(429).json({ error: "limit", message: `You've used all ${limit} of today's free generations. They reset at midnight (UTC).`, remaining: 0 });
    }

    try {
      const { text, provider } = await complete(built.messages, { maxTokens: built.maxTokens, json: built.json, env, fetchImpl });
      if (built.json) {
        let ideas;
        try { ideas = parseIdeas(text); }
        catch {
          await rpc("refund_credit", { uid: user.id }, deps).catch(() => {});
          return res.status(502).json({ error: "format", message: "The ideas came back in the wrong shape. Tap the button again." });
        }
        return res.status(200).json({ ideas, remaining, provider });
      }
      return res.status(200).json({ text, remaining, provider });
    } catch (e) {
      console.error(e.message);
      await rpc("refund_credit", { uid: user.id }, deps).catch(() => {});
      return res.status(503).json({ error: "busy", message: "ContentPod is very busy right now. Your credit wasn't used. Try again in a few minutes.", remaining: remaining + 1 });
    }
  };
}

export default makeHandler();
