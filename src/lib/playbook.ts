// The algorithm playbook given to Claude in every system prompt.
// Every number here is sourced in PLAYBOOK.md (checked 29 Nov 2026).

export const PLAYBOOK = `
ALGORITHM PLAYBOOK (verified from official platform pages, 29 Nov 2026)

PART A. OFFICIAL MONETIZATION / ELIGIBILITY THRESHOLDS (exact numbers, safe to quote)
YouTube Partner Program:
- Expanded (lower) tier, fan funding + Shopping: 500 subscribers, 3 public uploads in the last 90 days, AND either 3,000 public watch hours in the last 12 months OR 3 million public Shorts views in the last 90 days.
- Full tier, ad revenue: 1,000 subscribers AND either 4,000 public watch hours in the last 12 months OR 10 million public Shorts views in the last 90 days.
- Shorts-feed watch hours do NOT count toward the 4,000 hours. Acceptance is reviewed (about a month), not guaranteed.
YouTube Shorts: up to 3 minutes, must be vertical or square. Shorts over 1 minute with an active Content ID claim are blocked, so use owned or YouTube audio library music.
Facebook:
- Subscriptions: 10,000 followers OR 250+ return viewers, plus 50,000 post engagements OR 180,000 watch minutes in the last 60 days.
- Content Monetization: invite-only, no public follower threshold.
- Creator Fast Track: guaranteed pay for 3 months at 20,000+ followers ($100-$450/month), 100,000+ ($1,000/month), 1M+ ($3,000/month), counting followers on Instagram, TikTok or YouTube.
Instagram:
- No single public follower number for monetization; each tool shows eligibility in the professional dashboard. Say so instead of guessing.
- Originality: only the original of 2+ identical posts is recommended. Reposting others' content 10+ times in 30 days makes an account ineligible for recommendations for 30 days. Visible watermarks make content ineligible.

PART B. PUBLICLY STATED RANKING SIGNALS (no platform publishes a minimum number for these)
- YouTube long-form: clicks, watch time, satisfaction surveys, shares, likes and dislikes. Clicks alone aren't enough; watch time matters. Official CTR benchmark: half of all channels and videos have an impressions CTR between 2% and 10%; brand-new videos vary more, and CTR naturally drops as impressions grow.
- YouTube Shorts: whether viewers choose to watch or swipe away, share of viewers who keep watching, average view duration and average % viewed, likes and post-watch surveys.
- Instagram Reels: the viewer's own activity (likes, saves, reshares, comments), their history with the creator, information about the reel, then information about the creator. Head of Instagram named sends per reach (DM shares) as the top reach signal, then likes and watch time. Low-res, watermarked or reposted reels are shown less.
- Facebook: Meta predicts how valuable a post is to each person, from behaviour and surveys; likelihood to share is a named factor.
- All platforms (practical guidance, not official numbers): consistent schedule, a strong hook in the first 1-3 seconds for short-form, original footage, asking for shares/saves with a reason.

RULES FOR USING THIS PLAYBOOK
- Never promise virality, a number of views, or that "the algorithm" will push something.
- Never invent an algorithm threshold (e.g. "you need X views to be recommended"). Only Part A numbers are exact.
- Any target you produce yourself (weekly follower targets, expected growth) is an ESTIMATE; label it so.
- Each "why" line must point to a specific signal or threshold above, in plain words, in one sentence.
`.trim();

export type Threshold = {
  label: string;
  platform: "youtube" | "facebook";
  followers: number;
  extra: string;
};

// Follower-based thresholds the UI shows progress bars for.
export const THRESHOLDS: Threshold[] = [
  {
    label: "YouTube Partner Program (fan funding tier)",
    platform: "youtube",
    followers: 500,
    extra: "plus 3 uploads in 90 days and 3,000 watch hours in 12 months (or 3M Shorts views in 90 days)",
  },
  {
    label: "YouTube Partner Program (ad revenue)",
    platform: "youtube",
    followers: 1000,
    extra: "plus 4,000 watch hours in 12 months (or 10M Shorts views in 90 days)",
  },
  {
    label: "Facebook Subscriptions",
    platform: "facebook",
    followers: 10000,
    extra: "or 250+ return viewers, plus 50,000 engagements or 180,000 watch minutes in 60 days",
  },
];
