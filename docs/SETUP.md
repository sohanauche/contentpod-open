# ContentPod: setup guide

The whole setup takes about 30–40 minutes. Every service here is free and none of them needs a card.
Keep a notes app open: you'll copy **7 values** along the way and paste them into Vercel in Step 5.

| # | Value | Where you get it |
|---|---|---|
| 1 | `SUPABASE_URL` | Step 2 |
| 2 | `SUPABASE_ANON_KEY` | Step 2 |
| 3 | `SUPABASE_SERVICE_ROLE_KEY` | Step 2 (**secret**) |
| 4 | `GROQ_API_KEY` | Step 3 (**secret**) |
| 5 | `CEREBRAS_API_KEY` | Step 3 (**secret**, backup) |
| 6 | `OPENROUTER_API_KEY` | Step 3 (**secret**, backup) |
| 7 | `DAILY_LIMIT` | Type `10` (free generations per user per day) |

Secret keys go only into Vercel. Never post them in a chat, a screenshot or a WhatsApp group.

---

## Step 1: GitHub, 5 min
Sign in to GitHub, open this repository and tap **Fork** to make your own copy.

## Step 2: Supabase (logins and data), 10 min
1. Go to **supabase.com** → **Start your project** → **Continue with GitHub**.
2. Tap **New project**. Name: `contentpod`. Make up a strong database password and save it. Region: pick the closest to Nigeria that's offered (e.g. *West EU (London)* or *Central EU (Frankfurt)*). Tap **Create**, then wait about 2 minutes.
3. In the left menu, open **SQL Editor** → **New query**. Open `supabase/schema.sql`, copy all of it, paste it in, and tap **Run**. You should see "Success".
4. Left menu → **Authentication** → **Sign In / Providers** → **Email**. Turn **OFF** "Confirm email" and save.
   (Supabase's free plan only sends a few emails an hour. With confirmation on, new pilot users would get stuck waiting.)
5. Left menu → **Project Settings** → **API Keys**. Open the **Legacy API keys** tab and copy:
   - **anon / public** → this is `SUPABASE_ANON_KEY`
   - **service_role** (tap Reveal) → this is `SUPABASE_SERVICE_ROLE_KEY`, and it's secret
6. **Project Settings** → **Data API** (or **API**): copy the **Project URL** → `SUPABASE_URL`

## Step 3: Free AI services, 10 min
You need Groq at minimum. The other two are backups that take over when Groq is busy.
- **Groq**: go to **console.groq.com** and sign in with Google or GitHub → **API Keys** → **Create API Key** → name it `contentpod` → copy it → `GROQ_API_KEY`
- **Cerebras**: go to **cloud.cerebras.ai**, sign up → **API Keys** → create one → `CEREBRAS_API_KEY`
- **OpenRouter**: go to **openrouter.ai**, sign up → profile menu → **Keys** → **Create Key** → `OPENROUTER_API_KEY`

## Step 4: Vercel (puts it on the internet), 5 min
1. Go to **vercel.com** → **Sign Up** → **Hobby** → **Continue with GitHub**.
2. Tap **Add New…** → **Project**, find `contentpod` in the list, and tap **Import**. (If it doesn't appear, tap **Adjust GitHub App Permissions** and allow the repo.)
3. Leave Framework Preset on **Other**. Don't change any other build settings.

## Step 5: Add your values and launch
1. On the same screen, open **Environment Variables**. Add each of the 7 values from the table: the name on the left, the value on the right, then tap **Add**.
2. Tap **Deploy**. After about a minute you'll get a link like `contentpod-xyz.vercel.app`. That's your app.
3. Back in Supabase → **Authentication** → **URL Configuration**: set **Site URL** to that link and save.

## Step 6: Test it
1. Open the link, create an account, fill in My Brand and tap **Save**.
2. Try **Ideas**, then **Write this** on an idea.
3. The footer shows how many free generations you have left today.

If something says "isn't fully set up", a value is missing or misspelled in Vercel. Fix it under **Settings → Environment Variables**, then go to **Deployments** → **⋯** → **Redeploy**.

---

## Running the app day to day
- **See usage:** Supabase → SQL Editor, then run the query at the bottom of `schema.sql`.
- **Change the daily limit:** edit `DAILY_LIMIT` in Vercel, then Redeploy.
- **Swap AI models:** add `GROQ_MODEL`, `CEREBRAS_MODEL` or `OPENROUTER_MODEL` in Vercel (for example if a provider retires Llama 3.3). No code change needed.
- **Use your own method:** add `COACH_FRAMEWORK` in Vercel with your text, then Redeploy. Don't commit a private method to a public repository.
- **Privacy policy:** fill in every `[PLACEHOLDER]` in `public/privacy.html` before you share the app publicly. The app stores will ask for this page.
- **Own domain (optional, about $10–15 a year):** Vercel → Project → Settings → Domains.

## How it works
- `public/index.html`: the app people see.
- `api/generate.js`: checks the user is signed in, takes one credit, asks the AI, and refunds the credit if every AI service fails.
- `lib/providers.js`: tries Groq, then Cerebras, then OpenRouter.
- `lib/framework.js`: the starter coaching method.
- `lib/prompts.js`: the instructions for each task.
- `supabase/schema.sql`: database tables, privacy rules and credit counting.
- `test/run.mjs`: offline checks (`npm test`).
