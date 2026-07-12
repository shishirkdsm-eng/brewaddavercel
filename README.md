# BrewAdda — Validation Landing Page

A scroll-driven landing page for validating BrewAdda (India's craft beer discovery & community platform). As visitors scroll, a glass fills with beer (scroll-scrubbed video) while marketing copy pops in; at the end they vote on the features they're most excited about via floating beer bubbles.

## Local development

```bash
npm install
cp .env.example .env.local   # then paste your PostHog key
npm run dev
```

Open http://localhost:3000. Without a PostHog key the site works fully — analytics calls just no-op.

## Analytics setup (PostHog, free tier)

1. Create a free account at https://posthog.com (US cloud is fine).
2. Create a project → copy the **Project API Key** (`phc_...`) from Project Settings.
3. Put it in `.env.local` as `NEXT_PUBLIC_POSTHOG_KEY` (and on Vercel, see below).

### Metric → event mapping

| Validation metric | Where to look in PostHog |
| --- | --- |
| Number of visits | `$pageview` events (Insights → Trends). Unique visitors = unique persons. |
| Clicks per feature | `feature_bubble_clicked` events, broken down by `feature_title`. Deselections are logged as `feature_bubble_unclicked` so you can net them out. |
| Region of visitor | Automatic GeoIP on every event — break any insight down by `Country` / `Region` / `City`, or use the built-in Web Analytics dashboard. |
| Scrolled full content | `scrolled_full_content` event (fires once per visit at 100%). Funnel it against `$pageview` for a completion rate. Intermediate `scroll_depth` events fire at 25/50/75/100. |

Suggested starter insights: a Trends chart of `feature_bubble_clicked` by `feature_title` (the headline validation result), and a funnel `$pageview → scroll_depth 50 → scrolled_full_content → feature_bubble_clicked`.

## Deploying to Vercel

```bash
npm i -g vercel   # if needed
vercel            # from this folder, accept defaults
```

Or push the folder to a Git repo and import it at https://vercel.com/new.

Then in Vercel → Project → Settings → Environment Variables, add:

- `NEXT_PUBLIC_POSTHOG_KEY` = your `phc_...` key
- `NEXT_PUBLIC_POSTHOG_HOST` = `https://us.i.posthog.com`

Redeploy after adding the variables (they're inlined at build time).

## Project structure

- `components/ScrollExperience.tsx` — sticky full-viewport stage; scroll position scrubs `public/beer-scrub.mp4` (re-encoded all-keyframe H.264 for smooth seeking) while hero + five story sections fade in/out.
- `components/BubblePicker.tsx` — floating beer-bubble feature voting (the validation interaction).
- `components/ScrollDepthTracker.tsx` — fires scroll-depth milestones.
- `lib/content.ts` — all marketing copy + the six votable features. Edit copy here.
- `lib/analytics.ts` — every tracked event, in one place.
- `components/PostHogProvider.tsx` — PostHog bootstrap (pageviews + pageleave).
