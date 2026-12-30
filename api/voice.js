import { readAudio, transcribe, sortMessages, parseFields } from "../lib/voice.js";
import { complete } from "../lib/providers.js";
import { getUser, rpc } from "../lib/supabase.js";

export function makeVoiceHandler({ env = process.env, fetchImpl = fetch } = {}) {
  const deps = { env, fetchImpl };
  return async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({ error: "method", message: "Use POST." });
    const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    let user;
    try { user = await getUser(token, deps); } catch { user = null; }
    if (!user) return res.status(401).json({ error: "auth", message: "Please sign in again." });

    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
    body = body || {};
    const typed = String(body.text || "").trim();
    let audio;
    try { if (!typed) audio = readAudio(body); }
    catch (e) { return res.status(400).json({ error: "input", message: e.message }); }

    const limit = Math.max(1, parseInt(env.DAILY_LIMIT || "10", 10));
    let remaining;
    try { remaining = await rpc("consume_credit", { uid: user.id, daily_limit: limit }, deps); }
    catch { return res.status(503).json({ error: "db", message: "We couldn't reach the database. Try again in a minute." }); }
    if (typeof remaining !== "number" || remaining < 0) {
      return res.status(429).json({ error: "limit", message: `You've used all ${limit} of today's free generations. They reset at midnight (UTC).`, remaining: 0 });
    }
    const refund = async (code, message) => {
      await rpc("refund_credit", { uid: user.id }, deps).catch(() => {});
      return res.status(code).json({ error: "voice", message, remaining: remaining + 1 });
    };
    try {
      const transcript = typed || await transcribe(audio, deps);
      if (transcript.length < 15) return refund(422, "We couldn't make out enough. Try again somewhere quieter, or type your answer.");
      const { text } = await complete(sortMessages(transcript), { maxTokens: 1200, temperature: 0.2, json: true, env, fetchImpl, timeoutMs: 15000 });
      const fields = parseFields(text);
      if (!Object.keys(fields).length) return refund(422, "We couldn't find your details in that. Say who you are, what you do and who you help.");
      return res.status(200).json({ fields, transcript, remaining });
    } catch (e) {
      console.error(e.message);
      return refund(503, "Voice is busy right now. Your credit wasn't used. Try again, or type your answer.");
    }
  };
}
export default makeVoiceHandler();
