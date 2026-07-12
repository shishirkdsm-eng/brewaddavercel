import posthog from "posthog-js";

/**
 * Central analytics helpers. All events flow through here so the
 * validation metrics stay consistent:
 *
 *  - Visits            → PostHog $pageview (automatic, via PostHogProvider)
 *  - Region            → PostHog GeoIP enrichment (automatic on every event)
 *  - Clicks/feature    → feature_bubble_clicked
 *  - Full scroll       → scrolled_full_content (+ scroll_depth milestones)
 */

function capture(event: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (!posthog.__loaded) return; // no key configured — no-op
  posthog.capture(event, properties);
}

/** A feature bubble was clicked/selected in the excitement picker. */
export function trackFeatureClick(featureId: string, featureTitle: string) {
  capture("feature_bubble_clicked", {
    feature_id: featureId,
    feature_title: featureTitle,
  });
}

/** A feature bubble was un-selected (so votes can be netted out). */
export function trackFeatureUnclick(featureId: string, featureTitle: string) {
  capture("feature_bubble_unclicked", {
    feature_id: featureId,
    feature_title: featureTitle,
  });
}

/** Scroll depth milestone: 25 / 50 / 75 / 100 (fire each once per visit). */
export function trackScrollDepth(percent: 25 | 50 | 75 | 100) {
  capture("scroll_depth", { percent });
  if (percent === 100) {
    capture("scrolled_full_content");
  }
}

/** A story section in the scroll video experience became visible. */
export function trackStorySectionViewed(
  sectionId: string,
  headline: string,
  index: number
) {
  capture("story_section_viewed", {
    section_id: sectionId,
    section_headline: headline,
    section_index: index,
  });
}
