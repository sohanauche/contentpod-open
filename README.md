# ContentPod

An open source AI coach that helps professionals improve their profiles and plan, write and refine content for LinkedIn, Instagram, Facebook, X and TikTok.

**Status:** early pilot (v0.1).

## What it does
- Audits a profile and rewrites the headline, About and experience sections
- Suggests content ideas, writes posts and refines drafts
- Builds a four-week content plan
- Remembers each user's brand details
- Falls back from Groq to Cerebras to OpenRouter when a service is busy
- Limits daily use, and refunds the credit when generation fails

It is designed to run on free service tiers, and has no npm dependencies.

## Get started
Follow the [setup guide](docs/SETUP.md). To run the offline tests (Node 18 or newer):

```
npm test
```

## Use your own coaching method
The repository includes a generic starter method in `lib/framework.js`. Set the `COACH_FRAMEWORK` environment variable to replace it privately.

## Contribute
Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence
[AGPL-3.0](LICENSE). Copyright (C) 2026 Uchechi Uchenyi.
