# How ContentPod works

```
Browser (public/)
   |  sign-in token + task
   v
api/generate.js  -->  Supabase: check user, take one credit
   |
   v
lib/prompts.js + lib/framework.js  (build the instructions)
   |
   v
lib/providers.js: Groq -> Cerebras -> OpenRouter
   |
   v
Result, or an error and a refunded credit
```

## Design decisions

**Keys stay on the server.** The browser receives only the public Supabase URL and anonymous key. AI and service-role keys are read from environment variables.

**The database enforces access.** Row-level security limits people to their own brand details and usage. Only the server role can run the functions that take or return credits.

**Credits are taken before the AI call.** One database statement checks the limit and takes the credit, so simultaneous requests can't exceed it. The credit is returned if every provider fails or the ideas can't be read.

**Providers share one format.** Each entry in `lib/providers.js` uses the same OpenAI-compatible request, so adding another compatible provider means adding one entry. A provider without a key is skipped, and a slow one times out.

**Voice notes are not saved by ContentPod.** `api/voice.js` checks sign-in, sends the recording to Groq to become text, then asks the AI to sort the text into known fields only. The person checks the result before saving. Failed voice notes return the credit.

**The method is separate from the tasks.** `lib/framework.js` holds the coaching method and `lib/prompts.js` holds the task instructions. `COACH_FRAMEWORK` replaces the method without changing code.

**AI output is escaped before display.** The page escapes HTML before applying its small set of Markdown rules.

## Known limits
- AI output can be wrong. People should check facts and numbers before posting.
- Text is sent to the AI providers the operator configures. Operators should review those providers' terms and complete the privacy page.
- The method is sent to the AI provider as instructions. A determined user may be able to get the AI to reveal parts of it, so don't put secrets in it.
- Voice accuracy depends on accent, language and background noise, and has not been measured yet.
- The interface is in English only for now.
- The demo shows fixed samples and doesn't measure AI quality.
