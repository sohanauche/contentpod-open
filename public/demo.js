// Demo mode: lets anyone try the interface with no account, keys or server.
// Every result below is a fixed sample written for the example profile. No AI is called.
(function (root) {
  const ideas = [
    ["Awareness", "Myth/Mistake", "Text post", "Your app does not need more features", "Your users aren't asking for more. They're asking where the button went.", "Names a problem founders recognise at once."],
    ["Awareness", "Story", "Reel", "What a borrowed laptop taught me about design", "I learned to design on a laptop that wasn't mine.", "Lets new people meet the person behind the work."],
    ["Awareness", "Belief shift", "Text post", "Good design is not decoration", "If your design budget comes last, so do your sign-ups.", "Challenges a common belief in one line."],
    ["Authority", "Educational", "Carousel", "Five checks before you redesign onboarding", "Don't redesign anything until you've checked these five things.", "Shows a clear way of working."],
    ["Authority", "Case study", "Carousel", "How one onboarding flow got 38% more completions", "We didn't add a single feature. Completions still went up 38%.", "Turns a real result into a lesson."],
    ["Authority", "Educational", "Text post", "How to read a drop-off chart", "The biggest drop on your chart is rarely the real problem.", "Teaches something useful straight away."],
    ["Authority", "Proof", "Text post", "What 12 shipped apps have in common", "After 12 apps, I can usually spot the confusing screen first.", "Uses experience as evidence."],
    ["Demand", "Objection-breaker", "Text post", "We'll fix the design after launch", "'We'll fix it after launch' is the most expensive sentence in product.", "Answers a common reason to wait."],
    ["Demand", "Educational", "Carousel", "What you get in a UX audit", "Here's exactly what lands in your inbox after an audit.", "Removes uncertainty about the offer."],
    ["Demand", "Proof", "Text post", "Two audit spaces for next month", "I'm opening two UX audit spaces for fintech teams.", "Gives a clear next step."]
  ].map(([stage, type, format, title, hook, why]) => ({ stage, type, format, title, hook, why }));

  const text = {
    audit: `## Sales-page score
- **Who you are:** 8/10. The role is clear.
- **What you do:** 6/10. Tasks are listed, but the benefit is missing.
- **Who you help:** 5/10. Name the type of team you want to reach.
- **Why you're credible:** 7/10. The 38% result belongs near the top.
- **Next step:** 3/10. There is no invitation to get in touch.
## Quick wins
- Move your strongest result into the first two lines of About.
- Name your audience in the headline.
- End About with one clear way to contact you.
## New headline
Product Designer for fintech teams | I help more users finish signing up
## Your next 3 actions
- Replace the headline.
- Rewrite the opening of About.
- Pin the onboarding case study.`,
    create: `**We didn't add a single feature. Completions still went up 38%.**

A fintech team in Lagos thought their sign-up needed more explaining.

So we watched people use it. They weren't confused by the product. They were tired of the form.

We cut the steps that could wait, moved the hardest question later and showed people how far they had to go.

That was the work. More people finished signing up.

Before you add something new, watch five people use what you already have.

Where do people give up in your product?

---
**Why this works:** it opens with a surprising result and ends with a question the reader can answer.
**Best time to post:** a weekday morning, when your audience is starting work.`,
    followup: `**Completions went up 38%, and we didn't add a thing.**

A Lagos fintech thought users needed more explaining. They needed fewer steps.

We cut what could wait and moved the hardest question later.

Before you build more, watch five people use what you have.

Where do yours give up?`,
    plan: `## Week 1: The problem
- **Monday** - Your app does not need more features - Text post - Awareness
- **Tuesday** - Five checks before you redesign - Carousel - Authority
- **Thursday** - The 38% case study - Carousel - Authority
- **Friday** - What you get in a UX audit - Carousel - Demand
## Week 2: The method
- **Monday** - How to read a drop-off chart - Text post - Authority
- **Tuesday** - The borrowed laptop story - Reel - Awareness
- **Thursday** - A before and after screen - Carousel - Authority
- **Friday** - "We'll fix it after launch" - Text post - Demand
## Week 3: The proof
- **Monday** - Good design is not decoration - Text post - Awareness
- **Tuesday** - What 12 shipped apps have in common - Text post - Authority
- **Thursday** - One question I ask every client - Text post - Authority
- **Friday** - Two audit spaces - Text post - Demand
## Week 4: The invitation
- **Monday** - What I look for in the first minute - Reel - Authority
- **Tuesday** - A mistake I made early on - Text post - Awareness
- **Thursday** - Free audit day reminder - Text post - Demand
- **Friday** - Lessons from the audits - Carousel - Authority
## Monthly conversion event
Host a free audit day and review three sign-up screens live.`
  };

  function reply(task) {
    if (task === "ideas") return { ideas };
    if (!text[task]) throw { message: "Unknown task." };
    return { text: text[task] };
  }
  root.ContentPodDemo = { reply };
})(typeof window === "undefined" ? globalThis : window);
