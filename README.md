# ContentPod

**An open source AI coach that helps professionals explain what they do, at no cost to them.**

[**Try the demo**](https://sohanauche.github.io/contentpod-open/) (no account needed; results are fixed samples) · [Set it up](docs/SETUP.md) · [How it works](docs/ARCHITECTURE.md) · [Contribute](CONTRIBUTING.md)

![The ContentPod ideas screen, showing a balanced mix of content ideas](docs/screenshot.png)

## Why it exists
Many skilled people struggle to describe their own work online. Coaching helps, but it is limited by a coach's hours. AI writing tools can help too, but they often need a subscription and don't follow a coach's method.

ContentPod lets a coach, career service or community run its own assistant, with its own method, on free service tiers.

## What it does
- Lets people **talk instead of filling in a form**, then sorts what they said for them to check
- Reviews a profile and rewrites the headline, About and experience sections
- Suggests 10 ideas at a time, balanced across awareness, authority and demand
- Writes and refines posts, carousels, scripts and newsletters
- Builds a four-week content plan
- Uses the brand details each person saves

## What makes it different
- **Bring your own method.** Set `COACH_FRAMEWORK` to use a private coaching method without publishing it.
- **It keeps going on free tiers.** If Groq is busy, it tries Cerebras, then OpenRouter.
- **Failed requests don't cost users.** Their daily credit is returned.
- **It is told not to invent results.** The AI is instructed to leave [brackets] where a fact is missing.
- **Small enough to read.** Plain JavaScript, no npm dependencies and no build step.

## Run the tests
Node 18 or newer. No accounts or keys needed.

```
npm test
```

The tests cover prompts, voice notes, provider fallback, timeouts, sign-in checks, daily limits, refunds and the demo.

## Status and roadmap
Early pilot (v0.3). It will be tested first with the Content Coaching for Teams and Professionals community.

- [x] Core app, provider fallback and daily limits
- [x] Private coaching methods
- [x] Voice notes for setting up a profile
- [x] Demo that needs no account
- [ ] Community pilot and feedback
- [ ] Igbo interface, reviewed by a native speaker
- [ ] More languages from contributors
- [ ] Accessibility review

## Contribute
Translations, accessibility fixes and new AI providers are especially welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). Report security problems using [SECURITY.md](SECURITY.md).

## Licence
[AGPL-3.0](LICENSE). If you run a modified version as a service, share your changes with its users.

Copyright (C) 2026 Uchechi Uchenyi.
