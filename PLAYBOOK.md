# PlanToPost algorithm playbook

This is the written "playbook" the app gives Claude in its system prompt (see `src/lib/playbook.ts`).
Every number below was checked against the official page linked next to it on **29 November 2026**.
Platforms change these rules, so re-check the links before relying on them.

**Two rules the app follows:**
1. Platforms publish exact numbers for **monetization eligibility**. They do **not** publish a number of views, likes or watch hours that "the algorithm needs" to push a video. The app never invents one.
2. The app never promises virality. Anything that is not an official number is labelled as an estimate.

---

## Part A: Official monetization and eligibility thresholds (exact)

### YouTube Partner Program (YPP)

| Tier | What you get | Requirements |
|---|---|---|
| Expanded YPP (lower tier) | Fan funding (memberships, Super Chat, Super Thanks) and Shopping | **500 subscribers**, **3 public uploads in the last 90 days**, and either **3,000 public watch hours in the last 12 months** or **3 million public Shorts views in the last 90 days** |
| Full YPP | Everything above plus ad revenue sharing and YouTube Premium revenue | **1,000 subscribers** and either **4,000 public watch hours in the last 12 months** or **10 million public Shorts views in the last 90 days** |

Other YPP conditions: follow the channel monetization policies, live in a country where YPP is available, no active Community Guidelines strikes, 2-Step Verification on, advanced features access, and one linked AdSense account. Watch hours from Shorts in the Shorts feed do **not** count toward the 4,000. Meeting the numbers doesn't guarantee acceptance; review typically takes about a month.

Sources:
- [YouTube Partner Program overview & eligibility](https://support.google.com/youtube/answer/72851)
- [Overview of the expanded YouTube Partner Program](https://support.google.com/youtube/answer/13429240)

### YouTube Shorts format rules

- Shorts can be **up to 3 minutes** long and must be **square or vertical**. 16:9 videos count as long-form.
- A Short **over 1 minute** with an active Content ID copyright claim is **blocked** (it can't be played, recommended or monetized). Use music you own or the YouTube audio library.

Source: [Understand three-minute YouTube Shorts](https://support.google.com/youtube/answer/15424877)

### Facebook

- **Subscriptions** (fans pay monthly): **10,000 followers or 250+ return viewers**, plus either **50,000 post engagements or 180,000 watch minutes in the last 60 days**. Available in listed countries (including the US, UK, Canada, Germany and India), invite-only elsewhere.
  Source: [Facebook Subscriptions](https://creators.facebook.com/tools/fan-subs)
- **Facebook Content Monetization** (pay for Reels, videos, photos and text): **invite-only**, no public follower threshold.
- **Creator Fast Track** (for creators coming from other platforms): guaranteed monthly pay for 3 months at **20,000+ followers ($100 to $450 a month)**, **100,000+ followers ($1,000 a month)** and **1 million+ followers ($3,000 a month)**, counting followers on Instagram, TikTok or YouTube.
  Source: [Meta newsroom: Creator Fast Track](https://about.fb.com/news/2026/03/creator-fast-track-grow-your-audience-earn-money-on-facebook/)

### Instagram

- Instagram does **not** publish a single follower number for monetization. Each tool (subscriptions, gifts, bonuses, brand partnerships) has its own eligibility shown inside the app's professional dashboard. The app says this plainly instead of guessing a number.
- **Recommendation eligibility (official numbers):** if Instagram finds 2 or more identical posts, it recommends only the original. Accounts that repost other people's content **10 or more times in 30 days** without changing it in a meaningful way become **ineligible for recommendations** until 30 days after their last unoriginal post. Visible watermarks also make content ineligible.
  Source: [Instagram: Helping creators find new audiences (originality)](https://creators.instagram.com/recommendations-and-originality)

---

## Part B: Publicly stated ranking signals

These are what each platform says it looks at. None of them come with a published "minimum" number.

### YouTube (long-form)

- Signals YouTube names: **clicks, watch time, survey responses (satisfaction), sharing, likes and dislikes**. YouTube says clicks alone aren't enough, which is why watch time was added in 2012.
  Source: [YouTube blog: On YouTube's recommendation system (2021)](https://blog.youtube/inside-youtube/on-youtubes-recommendation-system/)
- Personalisation uses viewing behaviour, likes and dislikes, subscriptions and satisfaction surveys.
  Source: [How YouTube Works: recommendations](https://www.youtube.com/howyoutubeworks/product-features/recommendations/)
- **Click-through rate benchmark (official):** "Half of all channels and videos on YouTube have an impressions CTR that can range between **2% and 10%**." New channels and videos with under 100 views can vary more, and CTR naturally drops when a video gets lots of impressions.
  Source: [Impressions & click-through-rate FAQs](https://support.google.com/youtube/answer/7628154)

### YouTube Shorts

- YouTube judges a Short by whether viewers **choose to watch it or swipe away**, the share of viewers who keep watching, **average view duration and average % viewed**, and **likes and post-watch surveys**.
  Source: [YouTube Help: Search & discovery tips for Shorts](https://support.google.com/youtube/answer/11914225?co=YOUTUBE._YTVideoType%3Dshorts)

### Instagram Reels and feed

- Instagram's top Reels signals, in order: **the viewer's own activity** (likes, saves, reshares, comments), **their history with the creator**, **information about the reel** (audio, visuals, popularity) and **information about the creator**. Low-resolution, watermarked or already-posted reels are shown less.
  Source: [Instagram ranking explained](https://about.instagram.com/blog/announcements/instagram-ranking-explained)
- Adam Mosseri (head of Instagram) named **sends per reach** (how often people share a post by DM, relative to how many saw it) as the most important reach signal, followed by **likes** and **watch time** (June 2024).
  Source: [Social Media Today, 10 June 2024](https://www.socialmediatoday.com/news/instagram-chief-shares-insights-into-its-algorithms-creator-monetization/718540/)

### Facebook

- Meta says its systems predict how valuable a post will be to each person, using behaviour and survey feedback, and that **predicting you'll share a post** is one of the factors.
  Source: [Meta: How AI influences what you see on Facebook and Instagram](https://about.fb.com/news/2023/06/how-ai-ranks-content-on-facebook-and-instagram/)

### All platforms (practical guidance, not official numbers)

- Post on a consistent schedule so returning viewers know when to expect you.
- The first 1 to 3 seconds decide whether short-form viewers stay (supported by YouTube's "watch or swipe away" signal above).
- Post original footage. Repurpose your own videos freely, but remove other apps' watermarks first (Instagram rule above).
- Ask for shares and saves with a reason ("send this to the friend you'd go with"), because shares are a named signal on Instagram and Facebook.

Anything the app says beyond this page, such as a weekly follower target, is labelled as an **estimate**.
