/**
 * All marketing copy and feature definitions live here so the scroll
 * experience and the bubble picker stay in sync.
 */

export type Feature = {
  id: string;
  title: string;
  emoji: string;
  blurb: string;
};

/** The six things users can vote on in the excitement picker. */
export const FEATURES: Feature[] = [
  {
    id: "brewery-discovery",
    title: "Find Breweries Near Me",
    emoji: "🗺️",
    blurb: "Map-based discovery of craft breweries & taprooms in your city.",
  },
  {
    id: "tasting-notes",
    title: "Tasting Notes & Beer Guides",
    emoji: "🍺",
    blurb: "Curated catalogues that turn curious sippers into connoisseurs.",
  },
  {
    id: "food-pairings",
    title: "Indian Food Pairings",
    emoji: "🍛",
    blurb: "Which beer loves butter chicken? We know. You will too.",
  },
  {
    id: "community",
    title: "Check-ins & Community",
    emoji: "🍻",
    blurb: "Rate, review, and raise a glass with fellow enthusiasts.",
  },
  {
    id: "excise-guide",
    title: "State-wise Legal Guidance",
    emoji: "🧭",
    blurb: "Every state plays by different rules. We decode them all.",
  },
  {
    id: "brewery-dashboard",
    title: "Brewery Analytics Dashboard",
    emoji: "📊",
    blurb: "For brewers: analytics, visibility, and customer insight.",
  },
];

export type StorySection = {
  id: string;
  /** Flowy script kicker, e.g. "Discover" */
  kicker: string;
  /** Bold white headline */
  headline: string;
  /** Supporting marketing line */
  sub: string;
};

/** Sections that pop in as the mug fills. Order = scroll order. */
export const STORY_SECTIONS: StorySection[] = [
  {
    id: "discover",
    kicker: "Discover",
    headline: "200+ craft breweries. One tap away.",
    sub: "Map-based discovery built for India — find the taproom you didn't know was around the corner.",
  },
  {
    id: "taste",
    kicker: "Savour",
    headline: "Tasting notes that speak your language.",
    sub: "Curated beer catalogues, style guides, and pairings made for Indian palates — your IPA just met butter chicken.",
  },
  {
    id: "belong",
    kicker: "Belong",
    headline: "Your adda. Your people. Your pour.",
    sub: "Check in, rate, review, and share every great pint with a community that gets it.",
  },
  {
    id: "navigate",
    kicker: "Navigate",
    headline: "28 states. 28 rulebooks. One guide.",
    sub: "India's excise maze, decoded — know what's pouring, where, and how, before you go.",
  },
  {
    id: "empower",
    kicker: "Empower",
    headline: "Small breweries. Big-league tools.",
    sub: "Analytics, visibility, and direct reach for independent Indian brewers — the dashboard big beer doesn't want you to have.",
  },
];

export const HERO = {
  brand: "BrewAdda",
  tagline: "India's Craft Beer Adda",
  scrollHint: "Scroll to pour",
};

export const CLOSING = {
  kicker: "Now it's your round",
  headline: "What are you most excited about?",
  sub: "Tap the bubbles that speak to you. Your picks shape what we brew first.",
};
