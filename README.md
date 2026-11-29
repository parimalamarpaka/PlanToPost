# PlanToPost

**Stop guessing. Start posting with a plan.**
Your growth plan and every post in it, written for you.

A web app for new content creators (YouTube, Instagram, Facebook). Answer 8 questions and get:

1. **A 12-week growth plan**: realism rating, strategy, content pillars, posting schedule, weekly targets (estimates) and progress toward official monetization thresholds. Every recommendation has a "Why".
2. **Every post written**: title, hook, script, thumbnail text, caption, CTA and repurposing notes. Copy, Regenerate (unlimited) or Edit with Reset to original.
3. **A weekly check-in**: enter your numbers (or "Try with sample data") and next week's posts are rewritten around what worked.

The AI's knowledge of platform rules comes from [PLAYBOOK.md](PLAYBOOK.md), with a source for every number.

## Run it

- Next.js (App Router) + Tailwind, deployed on Vercel.
- Claude API, called only from the server route `src/app/api/generate/route.ts`.
- Set `ANTHROPIC_API_KEY` in Vercel → Settings → Environment Variables. Never commit it.
- Optional: `CLAUDE_MODEL` (default `claude-opus-5-5`). `MOCK_AI=1` returns sample data for local design testing.
- No logins. Everything is saved in the browser (localStorage).

```bash
npm install
npm run dev
```
