// Builds the message sent to the AI for each task. The coaching method lives in framework.js.
import { getFramework } from "./framework.js";

const FORMAT_RULES = `Format your answer in simple Markdown: ## and ### headings, short paragraphs, "-" bullets, **bold** for labels. No tables. No preamble and no closing remarks about yourself.`;

const PLATFORMS = ["LinkedIn", "Instagram", "Facebook", "X (Twitter)", "TikTok"];
const BRAND_FIELDS = ["name", "role", "audience", "outcome", "pains", "signature", "offer", "proof", "story", "platform", "tone"];

const clip = (v, n = 600) => String(v ?? "").replace(/\s+\n/g, "\n").trim().slice(0, n);
const pick = (v, list, dflt) => (list.includes(v) ? v : dflt);

export function brandBlock(brand = {}) {
  const b = {};
  for (const f of BRAND_FIELDS) b[f] = clip(brand[f], f === "proof" || f === "pains" || f === "story" ? 1200 : 300);
  return `ABOUT THE USER (write for them, in their voice):
Name: ${b.name}
Role/skill: ${b.role}
Who they help: ${b.audience}
Outcome they deliver: ${b.outcome}
Audience pains and objections: ${b.pains}
Signature message: ${b.signature}
Offer / what they want next: ${b.offer}
Proof and wins: ${b.proof}
Personal story: ${b.story}
Main platform: ${b.platform}
Voice: ${b.tone}`;
}

function taskPrompt(task, input, brand) {
  const platform = pick(input.platform, PLATFORMS, pick(brand.platform, PLATFORMS, "LinkedIn"));

  if (task === "audit") {
    const text = clip(input.profileText, 12000);
    if (!text) throw new Error("Paste your profile text first.");
    const goal = clip(input.goal, 120) || "Foreign clients and global opportunities";
    return {
      maxTokens: 3000,
      user: `TASK: Audit and optimize this person's ${platform} profile. Their goal: ${goal}.
PROFILE TEXT:
"""
${text}
"""

Return these sections:
## Sales-page score
Rate 1-10 on each of the five questions (who you are, what you do, who you help, why credible, next step) with one line of reason each, then an overall score.
## Quick wins
The 5 highest-impact fixes, most important first.
## New headline
3 options that follow the method, keyword-rich for ${platform}${platform === "LinkedIn" ? " (max 220 characters)" : ""}.
## New About section
Ready to paste. Follow the About guidance in the method. Use their real proof; put [brackets] where a number is missing.
## Experience, rewritten for impact
Action-Result bullets for their roles. Use [brackets] for missing figures.
## Featured, skills and banner
What to pin, 15 skills to add (core, soft, AI), and one banner idea (text + visual).
## Your next 3 actions
${FORMAT_RULES}`
    };
  }

  if (task === "ideas") {
    const sources = (Array.isArray(input.sources) ? input.sources : []).map((s) => clip(s, 120)).slice(0, 6);
    const extra = clip(input.extra, 400);
    return {
      json: true,
      maxTokens: 2500,
      user: `TASK: Give exactly 10 content ideas for ${platform}, split 3 Awareness, 4 Authority, 3 Demand.
Draw from: ${sources.join("; ") || "any source"}.${extra ? " Current context: " + extra : ""}
Each idea uses a different angle and content type.
Reply with ONLY a JSON object, no other text, in this shape:
{"ideas":[{"title":"...","hook":"the actual first line of the post","stage":"Awareness","type":"Myth/Mistake","format":"Text post","why":"one sentence on why it works for this audience"}]}
stage must be one of Awareness, Authority, Demand. type is e.g. Myth/Mistake, Case study, Objection-breaker, Proof, Belief shift, Educational, Story. format is e.g. Text post, Carousel, Reel.`
    };
  }

  if (task === "create") {
    const topic = clip(input.topic, 1500);
    if (!topic) throw new Error("Add a topic first.");
    const format = clip(input.format, 60) || "Text post";
    const job = clip(input.job, 80) || "Authority: show depth and expertise";
    const extras = [];
    if (input.story) extras.push("Tell it as a story that highlights a struggle, shows transformation and reinforces their expertise. Use their real story where it fits.");
    extras.push(input.cta ? "End with one clear, specific call to action tied to their offer." : "End with a soft, natural next step or a question that invites comments.");
    if (format.startsWith("Cold DM")) extras.push("Be personal and respectful, offer something useful and ask permission before pitching. Under 90 words. Give 2 versions.");
    if (format.startsWith("Carousel")) extras.push("Write slide by slide (Slide 1 = hook, last slide = CTA), max 25 words per slide, then a short caption.");
    if (format.startsWith("Short video")) extras.push("Give the hook (first 3 seconds), scenes with on-screen text and spoken lines, and the caption.");
    return {
      maxTokens: 2000,
      user: `TASK: Write a ${format} for ${platform}.
Topic: ${topic}
The post's job: ${job}.
${extras.join("\n")}
The first line must hook immediately. Simple words, speak like a friend, focus on the reader. Match the platform's length and style. Never invent numbers; use [brackets].
After the content, add a line "---" then **Why this works:** in one sentence, and **Best time to post:** a short suggestion.
${FORMAT_RULES}`
    };
  }

  if (task === "followup") {
    const draft = clip(input.draft, 8000);
    const ask = clip(input.instruction, 400);
    if (!draft || !ask) throw new Error("Write a draft first.");
    return {
      maxTokens: 2000,
      user: `Here is a draft written for this user:
"""
${draft}
"""
TASK: ${ask}
${FORMAT_RULES}`
    };
  }

  if (task === "plan") {
    const theme = clip(input.theme, 300) || "Grow visibility and attract clients for my offer";
    const freq = pick(String(input.perWeek), ["3", "4", "5", "7"], "4");
    return {
      maxTokens: 3500,
      user: `TASK: Build a 4-week ${platform} content plan. Theme: ${theme}. ${freq} posts per week.
Each week includes a value post, an authority post, an offer post and a proof post (add community or story posts if more than 4 per week; with 3 per week, combine proof into the authority post). Keep the whole month near 30% awareness, 40% authority, 30% demand. Give each week a theme.
For each post: **Day** - working title - format - stage (Awareness/Authority/Demand) - the opening hook line.
Finish with:
## Monthly conversion event
One event (live session, free audit day, challenge, webinar) in week 4, and 3 posts that promote it.
## Batch day checklist
How to create the whole week in one 2-3 hour session, and which free tool to schedule with (Buffer, Later, Metricool or Meta Suite).
${FORMAT_RULES}`
    };
  }

  throw new Error("Unknown task.");
}

export function buildPrompt(body = {}, env = process.env) {
  const brand = body.brand && typeof body.brand === "object" ? body.brand : {};
  const t = taskPrompt(String(body.task || ""), body.input && typeof body.input === "object" ? body.input : {}, brand);
  return {
    json: !!t.json,
    maxTokens: t.maxTokens,
    messages: [
      { role: "system", content: getFramework(env) },
      { role: "user", content: `${brandBlock(brand)}\n\n${t.user}` }
    ]
  };
}

// Read a JSON object out of a model reply, tolerating code fences or a stray sentence.
export function parseIdeas(text) {
  let s = String(text || "").trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) s = fence[1];
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  const x = s.indexOf("["), y = s.lastIndexOf("]");
  const arrayFirst = x >= 0 && (a < 0 || x < a);
  const data = arrayFirst ? JSON.parse(s.slice(x, y + 1)) : JSON.parse(a >= 0 && b > a ? s.slice(a, b + 1) : s);
  const list = Array.isArray(data) ? data : data.ideas;
  if (!Array.isArray(list)) throw new Error("No ideas list in reply");
  return list.slice(0, 12).map((i) => ({
    title: clip(i.title, 200), hook: clip(i.hook, 300), stage: clip(i.stage, 20),
    type: clip(i.type, 40), format: clip(i.format, 40), why: clip(i.why, 300)
  }));
}
