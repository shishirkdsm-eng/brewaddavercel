<wizard-report>
# PostHog post-wizard report

The wizard has completed a full PostHog integration for the BrewAdda Next.js 16 (App Router) landing page.

**What changed:**

- **`instrumentation-client.ts`** (new) — initialises PostHog using the recommended Next.js 15.3+ pattern before the React tree mounts. Uses the EU ingest host via a reverse proxy (`/ingest`), enables exception auto-capture, and respects `NODE_ENV` for debug logging.
- **`next.config.ts`** — added reverse proxy rewrites (`/ingest/…` → `eu.i.posthog.com`, `/ingest/static/…` and `/ingest/array/…` → `eu-assets.i.posthog.com`) and `skipTrailingSlashRedirect: true`. This keeps PostHog events from being blocked by ad blockers.
- **`components/PostHogProvider.tsx`** — removed the `useEffect`-based `posthog.init()` call (which was the old, component-driven init pattern); the component now just wraps children in `PHProvider` for React hook access. The stale `NEXT_PUBLIC_POSTHOG_KEY` env var reference is gone.
- **`lib/analytics.ts`** — added `trackStorySectionViewed()` helper for the new `story_section_viewed` event.
- **`components/ScrollExperience.tsx`** — added a `sectionViewFired` ref and fires `story_section_viewed` (once per section, per session) when a story section's visibility crosses 0.5 inside the RAF loop.
- **`.env.local`** — created with `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` set to the EU endpoint.

| Event name | Description | File |
|---|---|---|
| `feature_bubble_clicked` | A feature bubble was selected in the excitement picker | `components/BubblePicker.tsx` |
| `feature_bubble_unclicked` | A feature bubble was de-selected in the excitement picker | `components/BubblePicker.tsx` |
| `scroll_depth` | User reached a scroll depth milestone (25, 50, 75, or 100%) | `components/ScrollDepthTracker.tsx` |
| `scrolled_full_content` | User scrolled to 100% of the page | `components/ScrollDepthTracker.tsx` |
| `story_section_viewed` | A story section became visible during the scroll video experience | `components/ScrollExperience.tsx` |

## Next steps

We've built a dashboard and five insights to keep an eye on user behaviour as traffic arrives:

- [Analytics basics (wizard) — Dashboard](https://eu.posthog.com/project/221864/dashboard/812055)
- [Feature votes by feature (wizard)](https://eu.posthog.com/project/221864/insights/q8KpQiGo)
- [Scroll depth funnel (wizard)](https://eu.posthog.com/project/221864/insights/389zE8Xa)
- [Feature bubble clicks vs unclicks (wizard)](https://eu.posthog.com/project/221864/insights/zL7Z7hb3)
- [Story sections viewed by section (wizard)](https://eu.posthog.com/project/221864/insights/yuyIxeDP)
- [Unique full-page readers (wizard)](https://eu.posthog.com/project/221864/insights/Ww8kaEUW)

## Verify before merging

- [ ] Run a full production build (`npm run build`) and fix any lint or type errors introduced by the generated code.
- [ ] Run the test suite — call sites that were rewritten or instrumented may need updated mocks or fixtures.
- [ ] Add `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST` to `.env.example` and any onboarding/bootstrap scripts so collaborators know what to set.
- [ ] Wire source-map upload (`posthog-cli sourcemap` or your bundler's upload step) into CI so production stack traces de-minify.

### Agent skill

We've left an agent skill folder in your project. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.
</wizard-report>
